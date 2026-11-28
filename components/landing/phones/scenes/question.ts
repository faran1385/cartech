import { gsap } from "gsap";
import { zoomOf } from "./shared";
import type { CreateScene } from "./types";

/** The answers arrive, "Battery" is tapped and the check moves on a step. */
export const createScene: CreateScene = (root) => {
  const find = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-question="${name}"]`)!;

  const options = root.querySelectorAll<HTMLElement>(
    '[data-question="option"]',
  );
  const choice = find("choice");
  // Pressed as a whole, so its clipping never cuts the border of the option.
  const pressed = choice.parentElement;
  const check = find<SVGSVGElement>("check");
  const ripple = find("ripple");
  const fill = find("fill");
  const progress = find("progress");
  const nextProgress = find("next-progress");

  const rtl = getComputedStyle(root).direction === "rtl";
  // Options come in from the end side; the bar grows from the start side.
  const from = rtl ? -32 : 32;
  // How far each one has to fall to leave the part of the phone that shows.
  const cropBottom = root
    .closest(".phone-crop")!
    .getBoundingClientRect().bottom;
  const drops = Array.from(
    options,
    (option) =>
      (cropBottom - option.getBoundingClientRect().top) / zoomOf(option),
  );

  gsap.set(options, { autoAlpha: 0, x: from });
  gsap.set(check, { autoAlpha: 0, scale: 0 });
  gsap.set(fill, { scaleX: 0, transformOrigin: rtl ? "100% 50%" : "0% 50%" });
  gsap.set(ripple, { scale: 0 });

  const timeline = gsap.timeline({
    paused: true,
    repeat: -1,
    defaults: { duration: 0.45, ease: "power3.out" },
  });

  timeline
    .to(options, { autoAlpha: 1, x: 0, duration: 0.55, stagger: 0.1 }, 0.3)
    // The tap.
    .to(pressed, { scale: 0.95, duration: 0.14, ease: "power2.in" }, "+=0.9")
    .fromTo(
      ripple,
      { autoAlpha: 0.25, scale: 0 },
      {
        autoAlpha: 0,
        scale: 6,
        duration: 0.7,
        ease: "power2.out",
        immediateRender: false,
      },
      "<",
    )
    .set(choice, { attr: { "data-selected": "true" } }, "<0.1")
    .to(pressed, { scale: 1, duration: 0.35, ease: "back.out(3)" }, "<0.05")
    .to(check, { autoAlpha: 1, scale: 1, ease: "back.out(3)" }, "<")
    // One step further.
    .to(fill, { autoAlpha: 1, duration: 0.01 }, "+=0.4")
    .to(fill, { scaleX: 1, duration: 0.6, ease: "power2.inOut" }, "<")
    .to(progress, { autoAlpha: 0, y: -6, duration: 0.25 }, "<0.15")
    .fromTo(
      nextProgress,
      { autoAlpha: 0, y: 6 },
      { autoAlpha: 1, y: 0, duration: 0.3, immediateRender: false },
      "<0.1",
    )
    // A short look at the answer, then everything drops out, lowest first, so
    // the next round can bring it back in.
    .addLabel("outro", "+=1.1")
    .to(
      options,
      {
        y: (index) => drops[index],
        duration: 0.55,
        ease: "power2.in",
        stagger: { each: 0.08, from: "end" },
      },
      "outro",
    )
    .to([fill, nextProgress], { autoAlpha: 0, duration: 0.3 }, "<0.3")
    .to(progress, { autoAlpha: 1, y: 0, duration: 0.3 }, "<0.2");

  // The markup ships with the answer already picked; start without it.
  gsap.set(choice, { attr: { "data-selected": "false" } });

  return timeline;
};
