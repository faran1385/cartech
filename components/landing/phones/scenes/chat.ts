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
  const chips = Array.from(replies.children) as HTMLElement[];
  const [choice, ...otherChips] = chips;

  const room = visibleRoom(root, viewport);
  // Once a reply is chosen the others leave, and the row closes up by this much.
  const saved = replies.offsetHeight - choice.offsetHeight;
  const chipTop = replies.offsetTop;
  const chipBottom = chipTop + choice.offsetHeight;

  /** How far the conversation scrolls up so content ending here can be read. */
  const scrollFor = (bottom: number) => Math.min(0, room - bottom);
  const bottomOf = (element: HTMLElement) =>
    element.offsetTop + element.offsetHeight;

  /**
   * The same once the row has closed up. The chosen reply is never left half
   * under the title bar: it stays whole, or scrolls away completely.
   */
  const scrollAfterChoice = (bottom: number) => {
    const y = scrollFor(bottom - saved);
    const cutsChip = -y > chipTop && -y < chipBottom;
    return cutsChip ? -chipBottom : y;
  };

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

  const scrollTo = (y: number, position?: string) =>
    timeline.to(track, { y, duration: 0.6, ease: "power2.inOut" }, position);

  const show = (element: HTMLElement, y: number, position?: string) => {
    scrollTo(y, position);
    timeline.to(element, { autoAlpha: 1, y: 0, scale: 1 }, "<0.1");
  };

  /** Three bouncing dots in the spot where the next message will land. */
  const think = (top: number, y: number) => {
    timeline.set(typing, { top }, "+=0.35").to(track, {
      y,
      duration: 0.45,
      ease: "power2.inOut",
    });
    playTyping(timeline, typing);
  };

  timeline.to({}, { duration: 0.3 });
  show(user, scrollFor(bottomOf(user)));

  think(
    question.offsetTop,
    scrollFor(question.offsetTop + typing.offsetHeight),
  );
  show(question, scrollFor(bottomOf(question)), ">");
  timeline.to(chips, { autoAlpha: 1, y: 0, stagger: 0.08 }, ">-0.1");
  scrollTo(scrollFor(bottomOf(replies)), "<");

  // The first reply gets tapped.
  timeline
    .to(choice, { scale: 0.92, duration: 0.14, ease: "power2.in" }, "+=0.8")
    .set(choice, { attr: { "data-selected": "true" } })
    .to(choice, { scale: 1, duration: 0.35, ease: "back.out(3)" })
    .to(otherChips, { autoAlpha: 0, duration: 0.25 }, "+=0.1")
    .to(
      replies,
      { height: choice.offsetHeight, duration: 0.35, ease: "power2.inOut" },
      "<0.1",
    );

  const answerTop = answer.offsetTop - saved;
  think(answerTop, scrollAfterChoice(answer.offsetTop + typing.offsetHeight));
  show(answer, scrollAfterChoice(bottomOf(answer)), ">");
  show(start, scrollAfterChoice(bottomOf(start)), "+=0.25");

  // Hold on the finished conversation, then clear it for the next round.
  timeline
    .addLabel("outro", "+=2")
    .to(track, { autoAlpha: 0, duration: 0.4 }, "outro");

  // The markup ships with the reply already chosen; start without it.
  gsap.set(choice, { attr: { "data-selected": "false" } });

  return timeline;
};
