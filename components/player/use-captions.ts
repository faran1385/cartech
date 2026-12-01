import { useEffect, useState, type RefObject } from "react";

/**
 * The subtitle line to show now. The page draws it itself, so its size can be
 * chosen; while the browser shows the video on its own (picture in picture,
 * full screen on iPhone), the browser draws it instead.
 */
export function useCaptions(
  ref: RefObject<HTMLVideoElement | null>,
  lang: string | null,
) {
  const [cue, setCue] = useState({ lang: "", text: "" });

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    let selected: TextTrack | null = null;
    let native = false;

    const apply = () => {
      for (const track of Array.from(video.textTracks)) {
        if (track.language === lang) {
          selected = track;
          track.mode = native ? "showing" : "hidden";
        } else {
          track.mode = "disabled";
        }
      }
    };
    const update = () => {
      if (!lang) return;
      const text = Array.from(selected?.activeCues ?? [])
        .map((item) => (item as VTTCue).text)
        .join("\n");
      setCue({ lang, text });
    };
    const present = (value: boolean) => () => {
      native = value;
      apply();
    };

    apply();
    const track = selected as TextTrack | null;
    track?.addEventListener("cuechange", update);
    const events = [
      ["enterpictureinpicture", present(true)],
      ["leavepictureinpicture", present(false)],
      ["webkitbeginfullscreen", present(true)],
      ["webkitendfullscreen", present(false)],
    ] as const;
    for (const [name, listener] of events) {
      video.addEventListener(name, listener);
    }
    // Cues that were already there send no event.
    const frame = requestAnimationFrame(update);

    return () => {
      cancelAnimationFrame(frame);
      track?.removeEventListener("cuechange", update);
      for (const [name, listener] of events) {
        video.removeEventListener(name, listener);
      }
    };
  }, [ref, lang]);

  return lang && cue.lang === lang ? cue.text : "";
}
