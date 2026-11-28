import { gsap } from "gsap";
import { createScene as createQuestionScene } from "./phones/scenes/question";
import { createScene as createScanScene } from "./phones/scenes/scan";

/** Seconds between the front phone setting off and the back one. */
const ENTRANCE_STAGGER = 0.14;
const ENTRANCE = 0.85;
const SWAP = 1.1;
/** The swap progress where the phones are clear of each other: change depth. */
const DEPTH_CHANGE = 0.15;

type Phone = {
  element: HTMLElement;
  scene: gsap.core.Timeline;
};

type Slot = { x: number; y: number };

/**
 * The hero loop: both phones rise into place, the front one plays its screen,
 * they trade places along a circle, the other one plays, and so on. A phone
 * leaves the front still showing its result and clears it on the way back.
 * Returns a function that undoes everything.
 */
export function startHeroPhones(
  stage: HTMLElement,
  { enter }: { enter: boolean },
) {
  const elements = Array.from(
    stage.querySelectorAll<HTMLElement>("[data-hero-phone]"),
  );
  const [first, second] = elements;
  // If the stylesheet's fallback already showed them, do not hide them again.
  const alreadyShown = getComputedStyle(first).opacity !== "0";

  // Where the two places are in the layout. offset* ignores transforms.
  const front: Slot = { x: first.offsetLeft, y: first.offsetTop };
  const back: Slot = { x: second.offsetLeft, y: second.offsetTop };
  const width = first.offsetWidth;
  const apart = back.x - front.x;
  // How far each one steps outward so they can change depth without touching.
  const spread = Math.max(0, (width * 0.985 - Math.abs(apart) * 0.89) / 1.62);
  const outward = Math.sign(apart) * (spread + 3);
  /** Height of the circle: one phone passes over, the other under. */
  const lift = width * 0.13;

  let current: gsap.core.Animation | undefined;
  let visible = false;
  const play = <T extends gsap.core.Animation>(animation: T) => {
    current = animation;
    animation.paused(!visible);
    return animation;
  };

  /** Moves a phone to a point given in layout coordinates. */
  const place = (element: HTMLElement, x: number, y: number, scale = 1) => {
    gsap.set(element, {
      x: x - element.offsetLeft,
      y: y - element.offsetTop,
      scale,
    });
  };

  let phones: [Phone, Phone];

  const context = gsap.context(() => {
    gsap.set(elements, { transformOrigin: "50% 30%" });

    // Scenes measure the screen, so each is built while its phone is in front.
    const prepare = (
      element: HTMLElement,
      create: typeof createScanScene,
    ): Phone => {
      place(element, front.x, front.y);
      return { element, scene: create(element).repeat(0) };
    };
    phones = [
      prepare(first, createScanScene),
      prepare(second, createQuestionScene),
    ];
    place(first, front.x, front.y);
    place(second, back.x, back.y);
  }, stage);

  /** Plays the front phone's screen up to its result. */
  const turn = (active: Phone, waiting: Phone) => {
    const end = active.scene.labels.outro;
    play(
      gsap.fromTo(
        active.scene,
        { time: 0 },
        {
          time: end,
          duration: end,
          ease: "none",
          onComplete: () => swap(active, waiting),
        },
      ),
    );
  };

  const swap = (leaving: Phone, arriving: Phone) => {
    const state = { progress: 0 };
    const { scene } = arriving;
    const clearing = scene.duration() - scene.labels.outro;

    const timeline = gsap.timeline({
      onComplete: () => turn(arriving, leaving),
    });
    timeline.to(state, {
      progress: 1,
      duration: SWAP,
      ease: "power2.inOut",
      onUpdate: () => {
        const p = state.progress;
        const along = (1 - Math.cos(Math.PI * p)) / 2;
        const arc = Math.sin(Math.PI * p);
        // Out at the start and end, where the depth order has to look right.
        const step = Math.sin(2 * Math.PI * p) * outward;

        place(
          leaving.element,
          front.x + apart * along - step,
          front.y + (back.y - front.y) * along - lift * arc,
          1 - 0.12 * arc,
        );
        place(
          arriving.element,
          back.x - apart * along + step,
          back.y + (front.y - back.y) * along + lift * arc,
          1 + 0.05 * arc,
        );

        const passed = p >= DEPTH_CHANGE;
        leaving.element.style.zIndex = passed ? "1" : "2";
        arriving.element.style.zIndex = passed ? "2" : "1";
      },
    });
    // The arriving phone drops its old result on the way, and lands empty.
    timeline.fromTo(
      scene,
      { time: scene.labels.outro },
      {
        time: scene.duration(),
        duration: Math.min(clearing, SWAP),
        ease: "none",
        immediateRender: false,
      },
      0,
    );
    play(timeline);
  };

  const [lead, follower] = phones!;
  // The back phone waits with its result showing; the front one starts empty.
  follower.scene.time(follower.scene.labels.outro);
  lead.scene.time(0.001).time(0);
  for (const element of elements) element.dataset.ready = "";

  if (enter && !alreadyShown) {
    play(
      gsap.from(elements, {
        // From below the bottom edge of the stage.
        y: `+=${stage.clientHeight}`,
        duration: ENTRANCE,
        ease: "back.out(1.35)",
        stagger: ENTRANCE_STAGGER,
        onComplete: () => turn(lead, follower),
      }),
    );
  } else {
    turn(lead, follower);
  }

  // Nothing moves while the hero is off screen.
  const onScreen = new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.3;
      current?.paused(!visible);
    },
    { threshold: [0, 0.3] },
  );
  onScreen.observe(stage);

  return () => {
    onScreen.disconnect();
    current?.kill();
    context.revert();
    for (const element of elements) {
      delete element.dataset.ready;
      gsap.set(element, { clearProps: "transform,transformOrigin,zIndex" });
    }
  };
}
