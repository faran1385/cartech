import type {
  KeyboardEvent,
  MouseEvent,
  PointerEvent as ReactPointerEvent,
  RefObject,
  VideoHTMLAttributes,
} from "react";
import { readBuffered } from "@/lib/player/ranges";
import { useMiniPlayerStore } from "@/stores/mini-player";
import { usePlaybackStore } from "@/stores/playback";
import { usePlayerStore } from "@/stores/player";
import type { LessonVideo } from "@/types/watch";
import { toggleFullscreen } from "./fullscreen";
import { pickQuality } from "./pick-quality";
import {
  patch,
  sameRanges,
  selectSettings,
  selectVisible,
  type PlayerRuntime,
  type RuntimeState,
} from "./player-runtime";
import { RATES } from "./settings-panel";
import { STEP, type TimelineHandle } from "./timeline";
import type { useProgress } from "./use-progress";

/** Seconds without activity before the controls fade. */
const IDLE_MS = 2800;

/** What changes with the props; read when something happens, never in render. */
type Latest = {
  video: LessonVideo;
  onMiniplayer: () => void;
};

export type PlayerDeps = {
  runtime: PlayerRuntime;
  /** Where this visit starts, in seconds. */
  start: number;
  frame: RefObject<HTMLElement | null>;
  element: RefObject<HTMLVideoElement | null>;
  settingsButton: RefObject<HTMLButtonElement | null>;
  timeline: RefObject<TimelineHandle | null>;
  progress: ReturnType<typeof useProgress>;
  /** What to do once the video has loaded; null once it has. */
  pending: RefObject<{ time: number; play: boolean } | null>;
  /** Time of the last report while playing; null after a jump or a pause. */
  lastTick: RefObject<number | null>;
  latest: RefObject<Latest>;
};

/**
 * What the player does. Plain functions over refs and the runtime store, made
 * once, so every part of the player can call them without being re-rendered
 * by (or re-rendering) the player.
 */
export function createPlayerApi(deps: PlayerDeps) {
  const {
    runtime,
    start,
    frame,
    element,
    settingsButton,
    timeline,
    progress,
    pending,
    lastTick,
    latest,
  } = deps;
  const state = () => runtime.getState();
  const set = (partial: Partial<RuntimeState>) => patch(runtime, partial);
  const prefs = () => usePlayerStore.getState();
  const duration = () => latest.current.video.durationSeconds;
  let idleTimer: ReturnType<typeof setTimeout> | undefined;

  function wake() {
    if (!state().awake) set({ awake: true });
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => set({ awake: false }), IDLE_MS);
  }

  function sleep() {
    clearTimeout(idleTimer);
    set({ awake: false });
  }

  function dispose() {
    clearTimeout(idleTimer);
  }

  function finish() {
    set({ ended: true });
    // Nothing left to carry to another page.
    useMiniPlayerStore.getState().setActive(false);
  }

  function seek(seconds: number) {
    const node = element.current;
    const target = Math.min(duration(), Math.max(0, seconds));
    lastTick.current = null;
    set({ time: target, ended: false });
    usePlaybackStore.getState().setTime(Math.floor(target));
    wake();
    if (pending.current) pending.current.time = target;
    else if (node) node.currentTime = target;
  }

  function play() {
    const node = element.current;
    if (!node) return;
    if (!pending.current && node.currentTime >= duration() - 0.25) seek(0);
    // Refused without a press, or interrupted by a pause: nothing to report.
    void node.play().catch(() => {});
  }

  function toggle() {
    if (element.current?.paused) play();
    else element.current?.pause();
  }

  /** Notes how much of the file the browser has downloaded. */
  function measure(node: HTMLVideoElement) {
    const next = readBuffered(node.buffered);
    if (!sameRanges(state().buffered, next)) set({ buffered: next });
  }

  /** Playback went from `before` to `now`: did a chapter end on the way? */
  function chapterEnded(before: number, now: number, rate: number) {
    // A bigger step than playback makes between reports is a jump.
    if (now <= before || now - before > 1.5 * rate + 0.5) return;
    const { chapters } = latest.current.video;
    chapters.forEach((_, index) => {
      const end = chapters[index + 1]?.startSeconds ?? duration();
      if (before < end && now >= end) {
        timeline.current?.celebrate(index);
        // The bar is where it happens.
        wake();
      }
    });
  }

  /** The file's length and tracks are known: go where playback should be. */
  function ready(node: HTMLVideoElement) {
    const next = pending.current;
    pending.current = null;
    measure(node);
    node.playbackRate = prefs().rate;
    if (!next) return;
    node.currentTime = next.time;
    if (next.play) play();
  }

  function currentHeight() {
    return pickQuality(latest.current.video.qualities, prefs().quality).height;
  }

  function changeQuality(height: number) {
    const node = element.current;
    if (!node || height === currentHeight()) return;
    // The new file starts where this one was.
    pending.current ??= { time: node.currentTime, play: !node.paused };
    prefs().set({ quality: height });
  }

  function retry() {
    pending.current = { time: state().time, play: true };
    set({ failed: false });
    element.current?.load();
  }

  function toggleMute() {
    const { muted, volume, set: setPrefs } = prefs();
    setPrefs(
      muted || volume === 0
        ? { muted: false, volume: volume || 0.5 }
        : { muted: true },
    );
  }

  function changeVolume(value: number) {
    prefs().set({ volume: value, muted: value === 0 });
  }

  function toggleCaptions() {
    const { captionsOn, set: setPrefs } = prefs();
    setPrefs({ captionsOn: !captionsOn });
  }

  function cycleRate() {
    const { rate, set: setPrefs } = prefs();
    setPrefs({ rate: RATES[(RATES.indexOf(rate) + 1) % RATES.length] });
  }

  function toggleSettings() {
    const { settingsIn, small } = state();
    set({ settingsIn: settingsIn === small ? null : small });
  }

  function closeSettings() {
    set({ settingsIn: null });
  }

  function miniplayer() {
    latest.current.onMiniplayer();
  }

  function fullscreen() {
    toggleFullscreen(frame.current, element.current);
  }

  /** A file can load, or fail, before React starts passing on its events. */
  function catchUp() {
    const node = element.current;
    if (!node) return;
    if (node.error) set({ failed: true });
    else if (node.readyState >= node.HAVE_METADATA) ready(node);
  }

  /** A timestamp in a comment was pressed. */
  function jump(seconds: number) {
    seek(seconds);
    play();
    const box = frame.current?.getBoundingClientRect();
    if (box && box.top < 0) {
      const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
      frame.current?.scrollIntoView({
        block: "center",
        behavior: still ? "auto" : "smooth",
      });
    }
  }

  /** Links the player to the watch page. Returns what undoes it. */
  function attach() {
    const playback = usePlaybackStore.getState();
    playback.reset();
    playback.setTime(start);
    const node = element.current;
    const unsubscribe = usePlaybackStore.subscribe((now, before) => {
      if (now.jump && now.jump !== before.jump) jump(now.jump.seconds);
    });
    return () => {
      unsubscribe();
      // A video that has been closed or replaced must not keep playing.
      node?.pause();
    };
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement;
    const pressable = target.closest("button, a");
    const slider = target.tagName === "INPUT";
    const { time } = state();
    const { volume } = prefs();
    // Letters by their place on the keyboard, so any layout works.
    const actions: Record<string, (() => void) | undefined> = {
      Space: pressable ? undefined : toggle,
      KeyK: toggle,
      KeyM: toggleMute,
      KeyF: fullscreen,
      KeyC: toggleCaptions,
      KeyI: miniplayer,
      ArrowLeft: slider ? undefined : () => seek(time - STEP),
      ArrowRight: slider ? undefined : () => seek(time + STEP),
      ArrowUp: slider
        ? undefined
        : () => changeVolume(Math.min(1, volume + 0.1)),
      ArrowDown: slider
        ? undefined
        : () => changeVolume(Math.max(0, volume - 0.1)),
    };
    const action = actions[event.code];
    wake();
    if (!action) return;
    event.preventDefault();
    action();
  }

  function onPointerMove(event: ReactPointerEvent) {
    if (event.pointerType === "mouse") wake();
  }

  function onPointerLeave(event: ReactPointerEvent) {
    if (event.pointerType === "mouse" && state().playing) sleep();
  }

  function onSurface(event: MouseEvent) {
    const now = state();
    if (selectSettings(now)) return closeSettings();
    const touch = (event.nativeEvent as PointerEvent).pointerType === "touch";
    // A tap while playing shows or hides the controls; it does not pause.
    if (touch && now.playing) return selectVisible(now) ? sleep() : wake();
    toggle();
  }

  /** The video element's events. */
  const media: VideoHTMLAttributes<HTMLVideoElement> = {
    onLoadedMetadata: (event) => ready(event.currentTarget),
    onLoadedData: (event) => measure(event.currentTarget),
    onEmptied: () => set({ buffered: [] }),
    onPlay: () => {
      set({ playing: true, started: true, ended: false });
      useMiniPlayerStore.getState().setActive(true);
      wake();
    },
    onPause: (event) => {
      set({ playing: false, waiting: false });
      lastTick.current = null;
      if (pending.current) return;
      const node = event.currentTarget;
      progress.current?.played(
        Math.min(node.currentTime, duration()),
        node.playbackRate,
      );
      progress.current?.save();
    },
    onTimeUpdate: (event) => {
      const node = event.currentTarget;
      if (pending.current) return;
      const now = Math.min(node.currentTime, duration());
      set({ time: now });
      usePlaybackStore.getState().setTime(Math.floor(now));
      if (node.seeking || node.paused) {
        lastTick.current = null;
        return;
      }
      if (lastTick.current !== null) {
        chapterEnded(lastTick.current, now, node.playbackRate);
      }
      lastTick.current = now;
      progress.current?.played(now, node.playbackRate);
      // The lesson's length decides where it ends.
      if (now >= duration()) {
        finish();
        node.pause();
      }
    },
    onSeeking: (event) => {
      if (pending.current) return;
      progress.current?.jumped(
        Math.min(event.currentTarget.currentTime, duration()),
      );
    },
    onSeeked: (event) => {
      measure(event.currentTarget);
      if (event.currentTarget.paused) progress.current?.save();
    },
    onProgress: (event) => measure(event.currentTarget),
    onCanPlay: (event) => {
      set({ waiting: false });
      measure(event.currentTarget);
    },
    onEnded: () => finish(),
    onWaiting: () => set({ waiting: true }),
    onPlaying: () => set({ waiting: false }),
    onError: () => set({ failed: true, waiting: false }),
  };

  return {
    runtime,
    start,
    frame,
    element,
    settingsButton,
    timeline,
    media,
    wake,
    sleep,
    dispose,
    seek,
    toggle,
    changeQuality,
    retry,
    toggleMute,
    changeVolume,
    toggleCaptions,
    cycleRate,
    toggleSettings,
    closeSettings,
    miniplayer,
    fullscreen,
    catchUp,
    attach,
    onKeyDown,
    onPointerMove,
    onPointerLeave,
    onSurface,
  };
}

export type PlayerApi = ReturnType<typeof createPlayerApi>;
