import { gsap } from "gsap";
import { bubbleCorners, playTyping, visibleRoom } from "./shared";
import type { CreateScene } from "./types";

/** You describe the noise, the assistant asks, you pick a reply, it answers. */
export const createScene: CreateScene = (root) => {
  const find = <T extends HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-chat="${name}"]`)!;

  const viewport = find("viewport");
  const track = find("track");
  const user = find("user");
  const question = find("question");
  const replies = find("replies");
  const answer = find("answer");
  const start = find("start");
  const typing = find("typing");
  const chips = Array.from(replies.children);

  const room = visibleRoom(root, viewport);

  /** How far the conversation scrolls up so this element can be read. */
  const scrollFor = (element: HTMLElement) =>
    Math.min(0, room - element.offsetTop - element.offsetHeight);

  const corners = bubbleCorners(root);

  gsap.set([user, question, answer, start], {
    autoAlpha: 0,
    y: 14,
    scale: 0.96,
    transformOrigin: corners.them,
  });
  gsap.set(user, { transformOrigin: corners.you });
  gsap.set(chips, { autoAlpha: 0, y: 8 });

  const timeline = gsap.timeline({
    paused: true,
    repeat: -1,
    defaults: { duration: 0.45, ease: "power3.out" },
  });

  const scrollTo = (element: HTMLElement, position?: string) =>
    timeline.to(
      track,
      { y: scrollFor(element), duration: 0.6, ease: "power2.inOut" },
      position,
    );

  const show = (element: HTMLElement, position?: string) => {
    scrollTo(element, position);
    timeline.to(element, { autoAlpha: 1, y: 0, scale: 1 }, "<0.1");
  };

  /** Three bouncing dots in the spot where the next message will land. */
  const think = (next: HTMLElement) => {
    const bottom = next.offsetTop + typing.offsetHeight;
    timeline.set(typing, { top: next.offsetTop }, "+=0.35").to(track, {
      y: Math.min(0, room - bottom),
      duration: 0.45,
      ease: "power2.inOut",
    });
    playTyping(timeline, typing);
  };

  timeline.to({}, { duration: 0.3 });
  show(user);

  think(question);
  show(question, ">");
  timeline.to(chips, { autoAlpha: 1, y: 0, stagger: 0.08 }, ">-0.1");
  scrollTo(replies, "<");

  // The first reply gets tapped.
  const choice = chips[0];
  timeline
    .to(choice, { scale: 0.92, duration: 0.14, ease: "power2.in" }, "+=0.8")
    .set(choice, { attr: { "data-selected": "true" } })
    .to(choice, { scale: 1, duration: 0.35, ease: "back.out(3)" });

  think(answer);
  show(answer, ">");
  show(start, "+=0.25");

  // Hold on the finished conversation, then clear it for the next round.
  timeline.to(track, { autoAlpha: 0, duration: 0.4 }, "+=2");

  // The markup ships with the reply already chosen; start without it.
  gsap.set(choice, { attr: { "data-selected": "false" } });

  return timeline;
};
