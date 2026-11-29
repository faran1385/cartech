import { gsap } from "gsap";
import { visibleRoom } from "./shared";
import type { CreateScene } from "./types";

/** Matches gap-3 in the markup. */
const GAP = 12;
/** Room kept under the tapped button, in px. */
const BUTTON_GAP = 8;
/** The smallest the drawing gets to make room for a long instruction. */
const MIN_ART_HEIGHT = 96;
/** Where the circle sits in the battery drawing for the black (minus) clamp. */
const MINUS_TERMINAL_X = 84;

/** You check the terminal, report corrosion and get the next instruction. */
export const createScene: CreateScene = (root) => {
  const find = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-step="${name}"]`)!;
  const findAll = (name: string) =>
    root.querySelectorAll<HTMLElement>(`[data-step="${name}"]`);

  const viewport = find("viewport");
  const track = find("track");
  const art = find("art");
  const circle = find<SVGCircleElement>("circle");
  const text = find("text");
  const instruction = find("instruction");
  const nextInstruction = find("next-instruction");
  const primary = find("primary");
  const secondary = find("secondary");
  const answers = findAll("answer");
  const nextAnswers = findAll("next-answer");
  const fill = find("fill");
  const progress = find("progress");
  const nextProgress = find("next-progress");

  const rtl = getComputedStyle(root).direction === "rtl";
  // The finished instruction leaves by the start side; the next comes after it.
  const forward = rtl ? 40 : -40;

  // The still screen keeps the buttons at the bottom of the phone, out of sight.
  // For the scene they follow the text.
  const lift = text.offsetTop + text.offsetHeight + GAP - primary.offsetTop;
  const buttonBottom = primary.offsetTop + lift + primary.offsetHeight;
  // How far the screen then scrolls so that button can be seen being tapped.
  const room = visibleRoom(root, viewport);
  const scroll = Math.min(0, room - buttonBottom - BUTTON_GAP);

  // The next instruction has to be readable too: the drawing shrinks first, and
  // the screen stays scrolled by whatever is still missing. The auth panel also
  // keeps the next button clear of its bottom fade.
  const nextBottom = root.closest(".phone-fade")
    ? buttonBottom
    : text.offsetTop + nextInstruction.offsetHeight;
  const missing = Math.max(0, nextBottom + BUTTON_GAP - room);
  const shrink = Math.min(missing, art.offsetHeight - MIN_ART_HEIGHT);
  const nextScroll = shrink - missing;

  gsap.set([primary, secondary], { y: lift });
  gsap.set(fill, { scaleX: 0, transformOrigin: rtl ? "100% 50%" : "0% 50%" });

  const timeline = gsap.timeline({
    paused: true,
    repeat: -1,
    defaults: { duration: 0.45, ease: "power3.out" },
  });

  timeline
    // Fades back in after the previous round cleared the screen.
    .fromTo(
      track,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.3, immediateRender: false },
    )
    // The circle closes in on the terminal, its dashes still moving.
    .fromTo(
      circle,
      { attr: { r: 28 }, autoAlpha: 0 },
      {
        attr: { r: 17 },
        autoAlpha: 1,
        duration: 0.7,
        immediateRender: false,
      },
      "<",
    )
    .to(circle, { strokeDashoffset: -36, duration: 1.6, ease: "none" }, "<")
    .to(track, { y: scroll, duration: 0.7, ease: "power2.inOut" })
    // "Found corrosion" gets tapped.
    .to(primary, { scale: 0.95, duration: 0.14, ease: "power2.in" }, "+=0.5")
    .to(primary, { scale: 1, duration: 0.35, ease: "back.out(3)" })
    // On to the next step.
    .to(fill, { autoAlpha: 1, duration: 0.01 }, "+=0.15")
    .to(fill, { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, "<")
    .to(progress, { autoAlpha: 0, y: -6, duration: 0.25 }, "<0.15")
    .fromTo(
      nextProgress,
      { autoAlpha: 0, y: 6 },
      { autoAlpha: 1, y: 0, duration: 0.3, immediateRender: false },
      "<0.1",
    )
    .to(
      [instruction, ...answers],
      { autoAlpha: 0, x: forward, duration: 0.3, ease: "power2.in" },
      "<",
    )
    .to(track, { y: nextScroll, duration: 0.7, ease: "power2.inOut" }, "<0.1")
    .to(
      art,
      {
        height: art.offsetHeight - shrink,
        duration: 0.7,
        ease: "power2.inOut",
      },
      "<",
    )
    // The buttons sit at the bottom of the phone, so a shorter drawing does not
    // move them: they follow the text up by the same amount.
    .to(
      [primary, secondary],
      { y: lift - shrink, duration: 0.7, ease: "power2.inOut" },
      "<",
    )
    .to(
      circle,
      {
        attr: { cx: MINUS_TERMINAL_X },
        duration: 0.7,
        ease: "power2.inOut",
      },
      "<",
    )
    .fromTo(
      [nextInstruction, ...nextAnswers],
      { autoAlpha: 0, x: -forward },
      { autoAlpha: 1, x: 0, stagger: 0.06, immediateRender: false },
      "<0.25",
    )
    .to(circle, { strokeDashoffset: -90, duration: 2.2, ease: "none" }, "<")
    // Hold on the new instruction, then clear it for the next round.
    .addLabel("outro", ">-0.1")
    .to([track, fill, nextProgress], { autoAlpha: 0, duration: 0.4 }, "outro")
    .to(progress, { autoAlpha: 1, y: 0, duration: 0.3 }, "<0.2");

  return timeline;
};
