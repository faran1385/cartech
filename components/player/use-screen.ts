import { useEffect, useState, type RefObject } from "react";

type IPhoneVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/** Full screen, in whichever way the browser offers it. */
export function useScreen(
  frame: RefObject<HTMLElement | null>,
  video: RefObject<HTMLVideoElement | null>,
) {
  const [fullscreen, setFullscreen] = useState(false);

  useEffect(() => {
    const onChange = () =>
      setFullscreen(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, [frame]);

  function toggleFullscreen() {
    if (document.fullscreenElement) {
      void document.exitFullscreen();
    } else if (frame.current?.requestFullscreen) {
      // The frame, not the video, so the controls and subtitles come along.
      void frame.current.requestFullscreen().catch(() => {});
    } else {
      // iPhone can only fill the screen with the video itself.
      (video.current as IPhoneVideo | null)?.webkitEnterFullscreen?.();
    }
  }

  return { fullscreen, toggleFullscreen };
}
