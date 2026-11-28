import { gsap } from "gsap";
import { createWheelScene } from "../../lesson/wheel-scene";
import type { CreateScene } from "./types";

/** When the lesson starts, after the tap on the play button. */
const START = 0.55;

/**
 * Play is pressed, then the chapter loops: the drawing does the job while its
 * stretch of the progress bar fills and the knob carries the chapter's name.
 */
export const createScene: CreateScene = (root) => {
  const find = <T extends Element = HTMLElement>(name: string) =>
    root.querySelector<T>(`[data-player="${name}"]`)!;
  const all = (name: string) =>
    Array.from(root.querySelectorAll<HTMLElement>(`[data-player="${name}"]`));

  const button = find("button");
  const bar = find("bar");
  const knob = find("knob");
  const holder = find("labels");
  const chapters = all("chapter");
  const fills = all("fill");
  // The still picture shows the label of the chapter that plays.
  const labels = all("label");
  const current = labels.findIndex(
    (label) => getComputedStyle(label).visibility !== "hidden",
  );
  const chapter = chapters[current];
  const label = labels[current];

  const playback = { progress: 0 };
  const render = () => {
    gsap.set(fills[current], { scaleX: playback.progress });
    const x = chapter.offsetLeft + playback.progress * chapter.offsetWidth;
    gsap.set(knob, { x: x - knob.offsetLeft - knob.offsetWidth / 2 });
    gsap.set(holder, { x: x - holder.offsetLeft });
    // A label near either end stops at the edge of the bar.
    const half = label.offsetWidth / 2;
    const centre = gsap.utils.clamp(half, bar.offsetWidth - half, x);
    gsap.set(label, { x: centre - x });
  };
  render();

  const veil = root.querySelector('[data-wheel="veil"]')!;
  const picture = createWheelScene(root);
  const lesson = gsap.timeline({ repeat: -1, onUpdate: render });
  lesson
    .add(picture, 0)
    .to(
      playback,
      { progress: 1, duration: picture.duration(), ease: "none" },
      0,
    );

  const timeline = gsap.timeline({ paused: true });
  timeline
    .to(button, { scale: 0.88, duration: 0.14, ease: "power2.in" }, 0.2)
    .to(button, { autoAlpha: 0, scale: 1.5, duration: 0.35 }, ">")
    // A dip to black, and the lesson fades up from it.
    .to(veil, { autoAlpha: 1, duration: 0.2, ease: "none" }, START - 0.2)
    .add(lesson, START);

  return timeline;
};
