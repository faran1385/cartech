import { gsap } from "gsap";
import { createLesson } from "../../lesson/lesson-scene";
import type { CreateScene } from "./types";

/** When the lesson starts, after the tap on the play button. */
const START = 0.55;

/**
 * Play is pressed, then the lesson loops: the drawing does the job while the
 * progress bar fills chapter by chapter and the knob carries each one's name.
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
  const segments = all("chapter");
  const fills = all("fill");
  const labels = all("label");

  const { timeline: picture, chapters } = createLesson(root);
  const veil = root.querySelector('[data-lesson="veil"]')!;
  const lesson = gsap.timeline({ repeat: -1 });

  const render = () => {
    const time = lesson.time();
    const current = chapters.findLastIndex(({ start }) => time >= start);
    const { start, duration } = chapters[current];
    const played = gsap.utils.clamp(0, 1, (time - start) / duration);

    fills.forEach((fill, index) => {
      const scaleX = index === current ? played : index < current ? 1 : 0;
      gsap.set(fill, { scaleX });
    });
    const segment = segments[current];
    const x = segment.offsetLeft + played * segment.offsetWidth;
    gsap.set(knob, { x: x - knob.offsetLeft - knob.offsetWidth / 2 });
    gsap.set(holder, { x: x - holder.offsetLeft });

    // Each new chapter's name rises into place.
    const arrived =
      current === 0 ? 1 : gsap.utils.clamp(0, 1, (time - start) / 0.3);
    labels.forEach((label, index) => {
      const shown = index === current ? arrived : 0;
      // A label near either end stops at the edge of the bar.
      const half = label.offsetWidth / 2;
      const centre = gsap.utils.clamp(half, bar.offsetWidth - half, x);
      gsap.set(label, {
        autoAlpha: shown,
        x: centre - x,
        y: (1 - shown) * 6,
      });
    });
  };
  render();
  lesson.add(picture, 0).eventCallback("onUpdate", render);

  const timeline = gsap.timeline({ paused: true });
  timeline
    .to(button, { scale: 0.88, duration: 0.14, ease: "power2.in" }, 0.2)
    .to(button, { autoAlpha: 0, scale: 1.5, duration: 0.35 }, ">")
    // A dip to black, and the lesson fades up from it.
    .to(veil, { autoAlpha: 1, duration: 0.2, ease: "none" }, START - 0.2)
    .add(lesson, START);

  return timeline;
};
