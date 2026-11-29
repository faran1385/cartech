import { gsap } from "gsap";
import { createScene as createChatScene } from "@/components/landing/phones/scenes/chat";
import { createScene as createQuestionScene } from "@/components/landing/phones/scenes/question";
import { createScene as createScanScene } from "@/components/landing/phones/scenes/scan";
import { createScene as createStepScene } from "@/components/landing/phones/scenes/step";
import { createScene as createSupportScene } from "@/components/landing/phones/scenes/support";
import type { CreateScene } from "@/components/landing/phones/scenes/types";

const scenes: Record<string, CreateScene> = {
  scan: createScanScene,
  question: createQuestionScene,
  step: createStepScene,
  chat: createChatScene,
  support: createSupportScene,
};

const ENTRANCE = 1.5;
/** When the first screen starts: the spring has all but settled by then. */
const FIRST_SCREEN_AT = 0.9;
/** How soon a screen starts after its items begin to arrive. */
const SCENE_OVERLAP = 0.25;
/** How far an item travels while screens change, as a share of its width. */
const SLIDE = 40;

type Screen = {
  element: HTMLElement;
  /** The blocks of the screen, which change places one after another. */
  items: HTMLElement[];
  scene: gsap.core.Timeline;
};

/** Undoes the change of screens on its items. */
const reset = (items: HTMLElement[]) => {
  gsap.set(items, { xPercent: 0, clearProps: "filter" });
};

/** Takes a scene back to its first frame, the same way its own repeat would. */
const rewind = (scene: gsap.core.Timeline) =>
  scene.time(scene.duration()).time(0);

/**
 * The phone springs into place, then loops: a screen plays up to its result, its
 * items leave and the next screen's items take their place. The frame stays.
 * Screens play in the order of the markup. Returns a function that undoes
 * everything.
 *
 * The scenes own transform x/y, opacity and visibility of what they animate, so
 * the change of screens only uses xPercent and a filter, which they never touch.
 */
export function startAsidePhone(
  stage: HTMLElement,
  { enter }: { enter: boolean },
) {
  const phone = stage.querySelector<HTMLElement>("[data-aside-phone]")!;
  const elements = Array.from(
    stage.querySelectorAll<HTMLElement>("[data-aside-screen]"),
  );
  // If the stylesheet's fallback already showed it, do not hide it again.
  const alreadyShown = getComputedStyle(phone).opacity !== "0";
  // Forward is towards the start side: left in English, right in Farsi.
  const forward = getComputedStyle(stage).direction === "rtl" ? 1 : -1;

  let entrance: gsap.core.Timeline | undefined;
  let current: gsap.core.Animation | undefined;
  let visible = false;
  const play = <T extends gsap.core.Animation>(animation: T) => {
    current = animation;
    animation.paused(!visible);
    return animation;
  };

  let screens: Screen[] = [];

  const context = gsap.context(() => {
    // Built while everything is at rest, because the scenes measure the screen.
    screens = elements.map((element) => ({
      element,
      items: Array.from(element.firstElementChild!.children) as HTMLElement[],
      scene: scenes[element.dataset.asideScreen!](element).repeat(0),
    }));
  }, stage);

  /**
   * One screen's turn: its items arrive (except on the very first turn, when the
   * screen is already there), it plays up to its result, and its items leave.
   */
  const turn = (index: number, arriving: boolean) => {
    const { element, items, scene } = screens[index];
    // Scenes label where they start clearing; the change of screens replaces it.
    const end = scene.labels.outro;

    const timeline = gsap.timeline({
      onComplete: () => {
        gsap.set(element, { autoAlpha: 0 });
        rewind(scene);
        reset(items);
        turn((index + 1) % screens.length, true);
      },
    });
    if (arriving) {
      timeline.set(element, { autoAlpha: 1 }).fromTo(
        items,
        { xPercent: -SLIDE * forward, filter: "opacity(0)" },
        {
          xPercent: 0,
          filter: "opacity(1)",
          duration: 0.55,
          ease: "back.out(1.4)",
          stagger: 0.06,
        },
        0,
      );
    }
    timeline
      // The screen starts moving while its last items are still settling.
      .fromTo(
        scene,
        { time: 0 },
        { time: end, duration: end, ease: "none" },
        arriving ? SCENE_OVERLAP : 0,
      )
      .fromTo(
        items,
        { xPercent: 0, filter: "opacity(1)" },
        {
          xPercent: SLIDE * forward,
          filter: "opacity(0)",
          duration: 0.35,
          ease: "power2.in",
          stagger: 0.04,
          immediateRender: false,
        },
      );
    play(timeline);
  };

  for (const screen of screens) rewind(screen.scene);
  screens.forEach((screen, index) => {
    gsap.set(screen.element, { autoAlpha: index === 0 ? 1 : 0 });
  });
  phone.dataset.ready = "";

  if (enter && !alreadyShown) {
    entrance = gsap
      .timeline({ paused: true })
      // From below the bottom edge of the panel.
      .from(phone, {
        y: stage.clientHeight - parseFloat(getComputedStyle(stage).paddingTop),
        scale: 0.86,
        transformOrigin: "50% 0%",
        duration: ENTRANCE,
        ease: "elastic.out(1, 0.68)",
      })
      .from(phone, { opacity: 0, duration: 0.2, ease: "none" }, 0)
      // The first screen starts while the last ripples of the spring fade.
      .call(() => turn(0, false), [], FIRST_SCREEN_AT);
  } else {
    turn(0, false);
  }

  // Nothing moves while the panel is off screen.
  const onScreen = new IntersectionObserver(
    ([entry]) => {
      visible = entry.intersectionRatio >= 0.3;
      entrance?.paused(!visible);
      current?.paused(!visible);
    },
    { threshold: [0, 0.3] },
  );
  onScreen.observe(stage);

  return () => {
    onScreen.disconnect();
    entrance?.revert();
    current?.kill();
    context.revert();
    delete phone.dataset.ready;
    gsap.set(phone, { clearProps: "transform,transformOrigin,opacity" });
    for (const { element, items } of screens) {
      gsap.set(element, { clearProps: "opacity,visibility" });
      reset(items);
    }
  };
}
