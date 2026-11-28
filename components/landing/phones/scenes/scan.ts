import { gsap } from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { visibleRoom } from "./shared";
import type { CreateScene } from "./types";

gsap.registerPlugin(DrawSVGPlugin);

/** The sweep stays between the finding label and the bottom of what shows. */
const SWEEP_TOP = 56;
const SWEEP_MARGIN = 14;

/** The viewfinder locks on, draws the car, sweeps it and flags the battery. */
export const createScene: CreateScene = (root) => {
  const find = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-scan="${name}"]`)!;

  const viewfinder = find("viewfinder");
  const car = find<SVGSVGElement>("car");
  const line = find("line");
  const dot = find("dot");
  const finding = find("finding");
  const corners = root.querySelectorAll('[data-scan="corner"]');
  const shapes = car.querySelectorAll("path, circle");
  // Spread over a fixed time, however many shapes the car is made of.
  const stagger = { amount: 0.48 };

  const bottom =
    Math.min(viewfinder.clientHeight, visibleRoom(root, viewfinder)) -
    SWEEP_MARGIN;
  // The line moves relative to where it rests in the still screen.
  const sweepTo = (y: number) => y - line.offsetTop;

  // Hidden too: round line caps leave dots on a path drawn to 0%.
  gsap.set(shapes, { drawSVG: "0%", autoAlpha: 0 });
  gsap.set(corners, { autoAlpha: 0, scale: 1.6 });
  gsap.set(line, { autoAlpha: 0, y: sweepTo(SWEEP_TOP) });
  gsap.set(dot, { autoAlpha: 0, scale: 0 });
  gsap.set(finding, { autoAlpha: 0, y: -10, scale: 0.92 });

  const timeline = gsap.timeline({
    paused: true,
    repeat: -1,
    defaults: { duration: 0.45, ease: "power3.out" },
  });

  timeline
    .fromTo(
      car,
      { autoAlpha: 0 },
      { autoAlpha: 1, duration: 0.1, immediateRender: false },
    )
    .to(corners, { autoAlpha: 1, scale: 1, stagger: 0.05 }, 0.2)
    .to(
      shapes,
      { drawSVG: "100%", duration: 1.1, ease: "power2.inOut", stagger },
      "<0.15",
    )
    // Each shape appears as its own stroke begins.
    .to(shapes, { autoAlpha: 1, duration: 0.15, stagger }, "<0.05")
    // Down, up, then settle across the car.
    .to(line, { autoAlpha: 1, duration: 0.25 }, "+=0.1")
    .to(line, { y: sweepTo(bottom), duration: 1, ease: "sine.inOut" }, "<")
    .to(line, { y: sweepTo(SWEEP_TOP), duration: 1, ease: "sine.inOut" })
    .to(line, { y: 0, duration: 0.7, ease: "sine.inOut" })
    // Something is found.
    .to(dot, { autoAlpha: 1, scale: 1, ease: "back.out(3)" }, "-=0.1")
    .to(dot, {
      scale: 1.35,
      duration: 0.3,
      ease: "sine.inOut",
      repeat: 3,
      yoyo: true,
    })
    .to(finding, { autoAlpha: 1, y: 0, scale: 1, ease: "back.out(2)" }, "<0.2")
    // Hold on the result, then clear it for the next round.
    .addLabel("outro", "+=2")
    .to(
      [car, line, dot, finding, ...corners],
      { autoAlpha: 0, duration: 0.4 },
      "outro",
    );

  return timeline;
};
