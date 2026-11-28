import { gsap } from "gsap";
import type { CreateScene } from "./types";

/** Seconds the five chapters take together. */
const LENGTH = 12;
/** When playback starts, after the tap on the play button. */
const START = 0.6;
/** Centre of the disc and wheel in the drawing. */
const HUB = "120 64";

/**
 * The lesson plays: the bar fills at a steady rate, the label rides the knob and
 * names each chapter, and the drawing does the job: lift the car, take off the
 * wheel, remove the caliper, swap the pads, put it all back.
 */
export const createScene: CreateScene = (root) => {
  const find = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-player="${name}"]`)!;
  const all = (name: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(`[data-player="${name}"]`));
  const part = (name: string) =>
    root.querySelector<SVGElement>(`[data-brake="${name}"]`)!;

  const button = find("button");
  const bar = find("bar");
  const track = find("track");
  const knob = find("knob");
  const holder = find("labels");
  const chapters = all("chapter");
  const fills = all("fill");
  const labels = all("label");

  const drawing = part("drawing");
  const car = part("car");
  const wheel = part("wheel");
  const caliper = part("caliper");
  const holes = part("holes");
  const oldPad = part("old-pad");
  const newPad = part("new-pad");

  const sizes = chapters.map((chapter) => Number(chapter.dataset.size));
  const total = sizes.reduce((sum, size) => sum + size, 0);
  /** How far into the video each chapter begins, 0 to 1. */
  const starts = sizes.map(
    (_, index) =>
      sizes.slice(0, index).reduce((sum, size) => sum + size, 0) / total,
  );

  const playback = { progress: 0 };
  const render = () => {
    const position = playback.progress * total;
    let x = 0;
    chapters.forEach((chapter, index) => {
      const played = gsap.utils.clamp(
        0,
        1,
        (position - starts[index] * total) / sizes[index],
      );
      gsap.set(fills[index], { scaleX: played });
      if (played > 0) x = chapter.offsetLeft + played * chapter.offsetWidth;
    });
    gsap.set(knob, { x: x - knob.offsetLeft - knob.offsetWidth / 2 });
    gsap.set(holder, { x: x - holder.offsetLeft });
    // A label near either end stops at the edge of the bar.
    for (const label of labels) {
      const half = label.offsetWidth / 2;
      const centre = gsap.utils.clamp(half, bar.offsetWidth - half, x);
      gsap.set(label, { x: centre - x });
    }
  };
  gsap.set(drawing, { opacity: 0.35 });
  gsap.set(wheel, { autoAlpha: 1, svgOrigin: HUB });
  gsap.set(caliper, { x: 0, svgOrigin: HUB });
  gsap.set(holes, { svgOrigin: HUB });
  gsap.set(newPad, { autoAlpha: 0, x: 14, y: 34 });
  gsap.set(labels, { autoAlpha: 0, y: 6 });
  render();

  const timeline = gsap.timeline({
    paused: true,
    repeat: -1,
    defaults: { duration: 0.6, ease: "power2.inOut" },
    // On the whole timeline, so the bar also rewinds when the loop starts over.
    onUpdate: render,
  });
  /** The moment chapter `index` begins on the timeline. */
  const at = (index: number) => START + starts[index] * LENGTH;

  // Press play.
  timeline
    .to(button, { scale: 0.9, duration: 0.14 }, 0.15)
    .to(button, { autoAlpha: 0, scale: 1.35, duration: 0.35 }, ">")
    .to(drawing, { opacity: 1, duration: 0.4 }, "<")
    .fromTo([track, knob], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.3 }, 0)
    .to(playback, { progress: 1, duration: LENGTH, ease: "none" }, START);

  labels.forEach((label, index) => {
    if (index) {
      timeline.to(
        labels[index - 1],
        { autoAlpha: 0, y: -6, duration: 0.2 },
        at(index) - 0.1,
      );
    }
    timeline.to(label, { autoAlpha: 1, y: 0, duration: 0.3 }, at(index));
  });

  timeline
    // Lift the car off the ground.
    .to(car, { y: -9, duration: 0.8, ease: "back.out(1.6)" }, at(0) + 0.25)
    // Take off the wheel.
    .to(
      wheel,
      { x: -104, rotation: -150, autoAlpha: 0, duration: 1.1 },
      at(1) + 0.3,
    )
    // Remove the caliper.
    .to(
      caliper,
      { x: 44, rotation: 10, duration: 1, ease: "back.inOut(1.4)" },
      at(2) + 0.5,
    )
    // Old pad out, new pad in.
    .to(oldPad, { x: 14, y: -34, autoAlpha: 0 }, at(3) + 0.3)
    .to(
      newPad,
      { x: 0, y: 0, autoAlpha: 1, duration: 0.7, ease: "back.out(1.5)" },
      at(3) + 1,
    )
    // Everything back on, a test spin, and down.
    .to(caliper, { x: 0, rotation: 0, duration: 0.45 }, at(4))
    .to(holes, { rotation: 360, duration: 0.6 }, at(4) + 0.2)
    .to(wheel, { x: 0, rotation: 0, autoAlpha: 1, duration: 0.6 }, at(4) + 0.65)
    .to(car, { y: 0, duration: 0.4, ease: "power2.in" }, at(4) + 1.25)
    // Back to a paused video, ready for the next round.
    .to(
      [track, knob, labels[labels.length - 1]],
      { autoAlpha: 0, duration: 0.35 },
      START + LENGTH + 0.8,
    )
    .to(drawing, { opacity: 0.35, duration: 0.4 }, "<")
    .fromTo(
      button,
      { autoAlpha: 0, scale: 0.8 },
      { autoAlpha: 1, scale: 1, duration: 0.4, immediateRender: false },
      "<0.1",
    );

  return timeline;
};
