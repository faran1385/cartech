"use client";

import { History, LoaderCircle, Play, RotateCcw, X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { iconButtonClass } from "@/components/ui/icon-button";
import { Sheet } from "@/components/ui/sheet";
import { cn } from "@/lib/cn";
import { formatClock } from "@/lib/format";
import type { Locale } from "@/lib/i18n/config";
import { readBuffered, type Range } from "@/lib/player/ranges";
import type { WatchContent } from "@/lib/i18n/server";
import { useMiniPlayerStore } from "@/stores/mini-player";
import { usePlaybackStore } from "@/stores/playback";
import { usePlayerStore } from "@/stores/player";
import type { LessonVideo } from "@/types/watch";
import { PlayerControls } from "./player-controls";
import { playerFrameClass } from "./player-frame";
import { RATES, SettingsPanel } from "./settings-panel";
import { SettingsPopover } from "./settings-popover";
import { chapterAt, STEP, Timeline, type TimelineHandle } from "./timeline";
import { useAutoHide } from "./use-auto-hide";
import { useCaptions } from "./use-captions";
import { useProgress } from "./use-progress";
import { useScreen } from "./use-screen";
import { useWidth } from "./use-width";

export type VideoPlayerProps = {
  lessonKey: string;
  locale: Locale;
  video: LessonVideo;
  /** How much the account says was watched, 0 to 100. */
  watchedPercent: number;
  text: WatchContent["player"];
};

const captionSizes = {
  compact: ["text-xs", "text-sm", "text-[17px]"],
  wide: ["text-base", "text-xl", "text-[26px]"],
};

type Props = VideoPlayerProps & {
  /** Showing in the miniplayer rather than on the lesson's page. */
  mini: boolean;
  /** Goes to the miniplayer, or from it back to the lesson. */
  onMiniplayer: () => void;
};

/**
 * The video with its controls. Loaded in the browser only, once the saved
 * preferences are in place (see player-host.tsx).
 */
export default function VideoPlayer({
  lessonKey,
  locale,
  video,
  watchedPercent,
  text,
  mini,
  onMiniplayer,
}: Props) {
  const { durationSeconds: duration, chapters } = video;
  const frame = useRef<HTMLElement>(null);
  const element = useRef<HTMLVideoElement>(null);
  const settingsButton = useRef<HTMLButtonElement>(null);
  const timeline = useRef<TimelineHandle>(null);
  /** Time of the last report while playing; null after a jump or a pause. */
  const lastTick = useRef<number | null>(null);

  /** Where this visit starts: where it was left, unless it was finished. */
  const [start] = useState(() => {
    const saved =
      usePlayerStore.getState().lessons[lessonKey]?.position ??
      (watchedPercent / 100) * duration;
    return saved >= duration - 2 ? 0 : Math.floor(saved);
  });
  /** What to do once the video has loaded; null once it has. */
  const pending = useRef<{ time: number; play: boolean } | null>({
    time: start,
    play: false,
  });

  const [time, setTime] = useState(start);
  const [buffered, setBuffered] = useState<Range[]>([]);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [ended, setEnded] = useState(false);
  const [waiting, setWaiting] = useState(false);
  const [failed, setFailed] = useState(false);

  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);
  const rate = usePlayerStore((state) => state.rate);
  const captionsOn = usePlayerStore((state) => state.captionsOn);
  const chosenLang = usePlayerStore((state) => state.captionLang);
  const captionSize = usePlayerStore((state) => state.captionSize);
  const chosenQuality = usePlayerStore((state) => state.quality);
  const set = usePlayerStore((state) => state.set);

  const quality =
    video.qualities.find((item) => item.height === chosenQuality) ??
    video.qualities[0];
  const [probe] = useState(() => document.createElement("video"));
  const source =
    quality.sources.find((item) => probe.canPlayType(item.type)) ??
    quality.sources[0];

  const langs = video.subtitles.map((track) => track.lang);
  const preferred = chosenLang ?? locale;
  const captionLang =
    captionsOn && langs.length
      ? langs.includes(preferred)
        ? preferred
        : langs[0]
      : null;
  const cue = useCaptions(element, captionLang);

  const progress = useProgress(lessonKey);
  const screen = useScreen(frame, element);
  const width = useWidth(frame);
  // In full screen it is the full player again, wherever it came from.
  const small = mini && !screen.fullscreen;
  const size = small
    ? "mini"
    : width < 560
      ? "compact"
      : width < 760
        ? "medium"
        : "wide";
  const compact = size === "mini" || size === "compact";
  /** Settings stay open only in the shape of player they were opened in. */
  const [settingsIn, setSettingsIn] = useState<boolean | null>(null);
  const settings = settingsIn === small;
  /** The miniplayer on a large screen shows its settings over the picture. */
  const overPicture = small && window.matchMedia("(min-width: 768px)").matches;
  const { visible, wake, sleep } = useAutoHide(!playing || settings || failed);
  const closeSettings = useCallback(() => setSettingsIn(null), []);

  function finish() {
    setEnded(true);
    // Nothing left to carry to another page.
    useMiniPlayerStore.getState().setActive(false);
  }

  function play() {
    const node = element.current;
    if (!node) return;
    if (!pending.current && node.currentTime >= duration - 0.25) seek(0);
    // Refused without a press, or interrupted by a pause: nothing to report.
    void node.play().catch(() => {});
  }

  function toggle() {
    if (element.current?.paused) play();
    else element.current?.pause();
  }

  function seek(seconds: number) {
    const node = element.current;
    const target = Math.min(duration, Math.max(0, seconds));
    lastTick.current = null;
    setTime(target);
    setEnded(false);
    usePlaybackStore.getState().setTime(Math.floor(target));
    wake();
    if (pending.current) pending.current.time = target;
    else if (node) node.currentTime = target;
  }

  /** The file's length and tracks are known: go where playback should be. */
  /** Notes how much of the file the browser has downloaded. */
  function measure(node: HTMLVideoElement) {
    setBuffered(readBuffered(node.buffered));
  }

  /** Playback went from `before` to `now`: did a chapter end on the way? */
  function chapterEnded(before: number, now: number, rate: number) {
    // A bigger step than playback makes between reports is a jump.
    if (now <= before || now - before > 1.5 * rate + 0.5) return;
    chapters.forEach((_, index) => {
      const end = chapters[index + 1]?.startSeconds ?? duration;
      if (before < end && now >= end) {
        timeline.current?.celebrate(index);
        // The bar is where it happens.
        wake();
      }
    });
  }

  function ready(node: HTMLVideoElement) {
    const next = pending.current;
    pending.current = null;
    measure(node);
    node.playbackRate = rate;
    if (!next) return;
    node.currentTime = next.time;
    if (next.play) play();
  }

  function changeQuality(height: number) {
    const node = element.current;
    if (!node || height === quality.height) return;
    // The new file starts where this one was.
    pending.current ??= { time: node.currentTime, play: !node.paused };
    set({ quality: height });
  }

  function retry() {
    pending.current = { time, play: true };
    setFailed(false);
    element.current?.load();
  }

  const toggleMute = () =>
    set(
      muted || volume === 0
        ? { muted: false, volume: volume || 0.5 }
        : { muted: true },
    );
  const changeVolume = (value: number) =>
    set({ volume: value, muted: value === 0 });
  const toggleCaptions = () => set({ captionsOn: !captionsOn });

  useEffect(() => {
    const node = element.current;
    if (!node) return;
    node.volume = volume;
    node.muted = muted;
    node.defaultPlaybackRate = rate;
    node.playbackRate = rate;
  }, [volume, muted, rate, source.src]);

  // A file can load, or fail, before React starts passing on its events.
  const catchUp = useEffectEvent(() => {
    const node = element.current;
    if (!node) return;
    if (node.error) setFailed(true);
    else if (node.readyState >= node.HAVE_METADATA) ready(node);
  });
  useEffect(() => catchUp(), []);

  // A timestamp in a comment was pressed.
  const jump = useEffectEvent((seconds: number) => {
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
  });
  useEffect(() => {
    const playback = usePlaybackStore.getState();
    playback.reset();
    playback.setTime(start);
    const node = element.current;
    const unsubscribe = usePlaybackStore.subscribe((state, previous) => {
      if (state.jump && state.jump !== previous.jump) jump(state.jump.seconds);
    });
    return () => {
      unsubscribe();
      // A video that has been closed or replaced must not keep playing.
      node?.pause();
    };
  }, [start]);

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target as HTMLElement;
    const pressable = target.closest("button, a");
    const slider = target.tagName === "INPUT";
    // Letters by their place on the keyboard, so any layout works.
    const actions: Record<string, (() => void) | undefined> = {
      Space: pressable ? undefined : toggle,
      KeyK: toggle,
      KeyM: toggleMute,
      KeyF: screen.toggleFullscreen,
      KeyC: toggleCaptions,
      KeyI: onMiniplayer,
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

  function onSurface(event: MouseEvent) {
    if (settings) return closeSettings();
    const touch = (event.nativeEvent as PointerEvent).pointerType === "touch";
    // A tap while playing shows or hides the controls; it does not pause.
    if (touch && playing) return visible ? sleep() : wake();
    toggle();
  }

  const panel = (
    <SettingsPanel
      locale={locale}
      text={text}
      qualities={video.qualities.map((item) => item.height)}
      quality={quality.height}
      onQuality={changeQuality}
      captionLangs={langs}
      captionLang={captionLang}
      onCaptions={(lang) =>
        set(
          lang
            ? { captionsOn: true, captionLang: lang }
            : { captionsOn: false },
        )
      }
      captionSize={captionSize}
      onCaptionSize={(next) => set({ captionSize: next })}
      extras={
        compact
          ? {
              rate,
              onRate: (next) => set({ rate: next }),
              onMiniplayer: small
                ? undefined
                : () => {
                    closeSettings();
                    onMiniplayer();
                  },
              downloadUrl: video.downloadUrl,
            }
          : undefined
      }
    />
  );

  return (
    <section
      ref={frame}
      aria-label={text.label}
      onKeyDown={onKeyDown}
      onPointerMove={(event) => {
        if (event.pointerType === "mouse") wake();
      }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && playing) sleep();
      }}
      className={cn(
        playerFrameClass,
        "select-none [&:fullscreen]:rounded-none [&:fullscreen]:border-0",
        small && "size-full md:rounded-none md:border-0",
        !visible && "cursor-none",
      )}
    >
      <video
        ref={element}
        src={source.src}
        poster={video.poster}
        playsInline
        preload="metadata"
        className="absolute inset-0 size-full object-contain"
        onLoadedMetadata={(event) => ready(event.currentTarget)}
        onLoadedData={(event) => measure(event.currentTarget)}
        onEmptied={() => setBuffered([])}
        onPlay={() => {
          setPlaying(true);
          setStarted(true);
          setEnded(false);
          useMiniPlayerStore.getState().setActive(true);
          wake();
        }}
        onPause={(event) => {
          setPlaying(false);
          setWaiting(false);
          lastTick.current = null;
          if (pending.current) return;
          const node = event.currentTarget;
          progress.current?.played(
            Math.min(node.currentTime, duration),
            node.playbackRate,
          );
          progress.current?.save();
        }}
        onTimeUpdate={(event) => {
          const node = event.currentTarget;
          if (pending.current) return;
          const now = Math.min(node.currentTime, duration);
          setTime(now);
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
          if (now >= duration) {
            finish();
            node.pause();
          }
        }}
        onSeeking={(event) => {
          if (pending.current) return;
          progress.current?.jumped(
            Math.min(event.currentTarget.currentTime, duration),
          );
        }}
        onSeeked={(event) => {
          measure(event.currentTarget);
          if (event.currentTarget.paused) progress.current?.save();
        }}
        onProgress={(event) => measure(event.currentTarget)}
        onCanPlay={(event) => {
          setWaiting(false);
          measure(event.currentTarget);
        }}
        onEnded={finish}
        onWaiting={() => setWaiting(true)}
        onPlaying={() => setWaiting(false)}
        onError={() => {
          setFailed(true);
          setWaiting(false);
        }}
      >
        {video.subtitles.map((track) => (
          <track
            key={track.lang}
            kind="subtitles"
            src={track.src}
            srcLang={track.lang}
          />
        ))}
      </video>

      {/* Pressing the picture. Keyboards use the play button in the bar. */}
      <button
        type="button"
        tabIndex={-1}
        aria-hidden
        onClick={onSurface}
        className={cn(
          "absolute inset-0 size-full outline-none",
          visible && "cursor-pointer",
        )}
      />

      <div
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 bottom-[76px] flex items-center justify-center",
          !small && "md:bottom-24",
        )}
      >
        {waiting && !failed ? (
          <span role="status">
            <LoaderCircle
              className="size-10 animate-spin text-screen-accent"
              aria-hidden
            />
            <span className="sr-only">{text.loading}</span>
          </span>
        ) : (
          !playing &&
          !failed && (
            <span
              aria-hidden
              className={cn(
                "flex size-[52px] items-center justify-center rounded-full bg-screen-accent text-screen",
                !small && "md:size-20",
              )}
            >
              {ended ? (
                <RotateCcw
                  className={cn("size-6", !small && "md:size-8")}
                  strokeWidth={2.25}
                />
              ) : (
                <Play
                  className={cn("size-6 fill-current", !small && "md:size-8")}
                  strokeWidth={0}
                />
              )}
            </span>
          )
        )}
      </div>

      {!small && !started && start > 0 && time === start && !failed && (
        <span className="tabular pointer-events-none absolute start-3 top-2.5 flex h-[26px] items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-bold text-brand-action md:start-5 md:top-5 md:h-7">
          <History className="size-3.5" strokeWidth={2} aria-hidden />
          {text.resumed.replace("{time}", formatClock(locale, start))}
        </span>
      )}

      {cue && (
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 flex justify-center px-5 transition-[bottom]",
            visible ? "bottom-[82px]" : "bottom-3",
            !small && "md:px-16",
            !small && (visible ? "md:bottom-24" : "md:bottom-6"),
          )}
        >
          <span
            dir="auto"
            lang={captionLang ?? undefined}
            className={cn(
              "max-w-full rounded-sm bg-screen/75 px-2 py-0.5 text-center leading-[1.4] whitespace-pre-line text-on-screen",
              !small && "md:px-3 md:py-1",
              captionSizes[compact ? "compact" : "wide"][captionSize],
            )}
          >
            {cue}
          </span>
        </div>
      )}

      {failed && (
        <div
          role="alert"
          className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-screen px-6 pb-16 text-center"
        >
          <p>{text.error}</p>
          <button
            type="button"
            onClick={retry}
            className="h-11 cursor-pointer rounded-lg border border-on-screen/30 px-5 font-medium hover:bg-on-screen/10 focus-visible:outline-screen-accent"
          >
            {text.retry}
          </button>
        </div>
      )}

      <div
        dir="ltr"
        onFocus={wake}
        className={cn(
          "absolute inset-x-0 bottom-0 bg-linear-to-t from-screen/90 via-screen/60 to-transparent px-3 pt-2 pb-0.5 transition-opacity duration-300",
          !small && "md:px-5 md:pt-6 md:pb-3",
          !visible &&
            "pointer-events-none opacity-0 has-[:focus-visible]:pointer-events-auto has-[:focus-visible]:opacity-100",
        )}
      >
        <Timeline
          ref={timeline}
          locale={locale}
          time={time}
          duration={duration}
          buffered={buffered}
          chapters={chapters}
          labels={text}
          onSeek={seek}
        />
        <PlayerControls
          locale={locale}
          text={text}
          size={size}
          playing={playing}
          time={time}
          duration={duration}
          chapter={chapterAt(chapters, time)?.title ?? ""}
          volume={volume}
          muted={muted}
          rate={rate}
          captionsOn={captionLang !== null}
          settingsOpen={settings}
          fullscreen={screen.fullscreen}
          downloadUrl={video.downloadUrl}
          settingsRef={settingsButton}
          onToggle={toggle}
          onMute={toggleMute}
          onVolume={changeVolume}
          onCaptions={toggleCaptions}
          onRate={() =>
            set({ rate: RATES[(RATES.indexOf(rate) + 1) % RATES.length] })
          }
          onSettings={() => setSettingsIn(settings ? null : small)}
          onMiniplayer={onMiniplayer}
          onFullscreen={screen.toggleFullscreen}
        />
      </div>

      {compact && !overPicture ? (
        <Sheet
          open={settings}
          onClose={closeSettings}
          label={text.settingsTitle}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">{text.settingsTitle}</h2>
            <button
              type="button"
              aria-label={text.close}
              onClick={closeSettings}
              className={cn(iconButtonClass, "-me-3 cursor-pointer")}
            >
              <X className="size-[22px]" strokeWidth={1.75} aria-hidden />
            </button>
          </div>
          {/* Starts at the first page again each time it opens. */}
          {settings && panel}
        </Sheet>
      ) : (
        settings && (
          <SettingsPopover
            locale={locale}
            label={text.settingsTitle}
            trigger={settingsButton}
            onClose={closeSettings}
            className={
              overPicture
                ? "inset-0 max-h-none w-auto rounded-none border-0"
                : undefined
            }
          >
            {overPicture && (
              <div className="flex items-center justify-between ps-3">
                <h2 className="font-bold">{text.settingsTitle}</h2>
                <button
                  type="button"
                  aria-label={text.close}
                  onClick={closeSettings}
                  className={cn(iconButtonClass, "cursor-pointer")}
                >
                  <X className="size-5" strokeWidth={1.75} aria-hidden />
                </button>
              </div>
            )}
            {panel}
          </SettingsPopover>
        )
      )}
    </section>
  );
}
