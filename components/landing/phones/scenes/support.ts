import { gsap } from "gsap";
import { bubbleCorners, playTyping, visibleRoom } from "./shared";
import type { CreateScene } from "./types";

/** Space between the newest message and the message field, in px. */
const COMPOSER_GAP = 8;
/** Matches gap-3 in the markup. */
const GAP = 12;
const SECONDS_PER_LETTER = 0.05;

/** You open a chat with the team, type what is wrong, and a person answers. */
export const createScene: CreateScene = (root) => {
  const find = <T extends HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-support="${name}"]`)!;

  const viewport = find("viewport");
  const track = find("track");
  const greeting = find("greeting");
  const thread = find("thread");
  const reply = find("reply");
  const answer = find("answer");
  const typing = find("typing");
  const composer = find("composer");
  const placeholder = find("placeholder");
  const draft = find("draft");
  const send = find("send");
  const tap = find("tap");
  const menu = Array.from(
    root.querySelectorAll<HTMLElement>('[data-support="menu"]'),
  );

  // The message field sits at the lowest point that can still be seen.
  const composerTop = visibleRoom(root, viewport) - composer.offsetHeight;
  const threadTop = greeting.offsetTop + greeting.offsetHeight + GAP;

  /** How far the conversation scrolls up to keep this above the field. */
  const scrollFor = (bottom: number) =>
    Math.min(0, composerTop - COMPOSER_GAP - bottom);
  const bottomOf = (message: HTMLElement) =>
    threadTop + message.offsetTop + message.offsetHeight;

  const corners = bubbleCorners(root);
  const hidden = { autoAlpha: 0, y: 14, scale: 0.96 };

  gsap.set(thread, { top: threadTop });
  gsap.set(composer, { top: composerTop, y: 14 });
  // Removed rather than hidden, so a long draft takes no room once sent.
  gsap.set(draft, { display: "none" });
  gsap.set([greeting, answer], { ...hidden, transformOrigin: corners.them });
  gsap.set(reply, { ...hidden, transformOrigin: corners.you });
  // Until the chat opens, the menu sits where the greeting will be.
  gsap.set(menu, { y: -(greeting.offsetHeight + GAP) });

  const timeline = gsap.timeline({
    paused: true,
    repeat: -1,
    defaults: { duration: 0.45, ease: "power3.out" },
  });

  const scrollTo = (bottom: number, position?: string) =>
    timeline.to(
      track,
      { y: scrollFor(bottom), duration: 0.45, ease: "power2.inOut" },
      position,
    );

  const show = (message: HTMLElement, bottom: number, position?: string) => {
    scrollTo(bottom, position);
    timeline.to(message, { autoAlpha: 1, y: 0, scale: 1 }, "<0.1");
  };

  // Fades back in after the previous round cleared the screen.
  timeline.fromTo(
    track,
    { autoAlpha: 0 },
    { autoAlpha: 1, duration: 0.3, immediateRender: false },
  );

  // "Message the team" gets tapped.
  const [option] = menu;
  timeline
    .to(option, { scale: 0.95, duration: 0.14, ease: "power2.in" }, "+=0.8")
    .to(tap, { autoAlpha: 1, duration: 0.14 }, "<")
    .to(option, { scale: 1, duration: 0.35, ease: "back.out(3)" })
    .to(menu, { autoAlpha: 0, duration: 0.25, stagger: 0.05 }, "+=0.15")
    .to(greeting, { autoAlpha: 1, y: 0, scale: 1 })
    .to(composer, { autoAlpha: 1, y: 0 }, "<0.15");

  // You type the problem, letter by letter.
  const letters = Array.from(draft.dataset.text ?? "");
  const typed = { count: 0 };
  timeline
    .set(placeholder, { autoAlpha: 0 }, "+=0.5")
    .set(draft, { display: "inline" }, "<")
    .to(
      typed,
      {
        count: letters.length,
        duration: letters.length * SECONDS_PER_LETTER,
        ease: "none",
        onUpdate: () => {
          draft.textContent = letters
            .slice(0, Math.round(typed.count))
            .join("");
        },
      },
      "<",
    )
    .to(send, { scale: 0.82, duration: 0.14, ease: "power2.in" }, "+=0.3")
    .to(send, { scale: 1, duration: 0.3, ease: "back.out(3)" })
    .set(draft, { display: "none" }, "<")
    .set(placeholder, { autoAlpha: 1 }, "<");

  show(reply, bottomOf(reply), "<");

  // A person on the team writes back.
  timeline.set(typing, { top: answer.offsetTop }, "+=0.5");
  scrollTo(threadTop + answer.offsetTop + typing.offsetHeight);
  playTyping(timeline, typing);
  show(answer, bottomOf(answer), ">");

  // Hold on the finished conversation, then clear it for the next round.
  timeline
    .addLabel("outro", "+=2")
    .to([track, composer], { autoAlpha: 0, duration: 0.4 }, "outro");

  return timeline;
};
