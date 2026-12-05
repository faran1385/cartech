type IPhoneVideo = HTMLVideoElement & { webkitEnterFullscreen?: () => void };

/** Full screen, in whichever way the browser offers it. */
export function toggleFullscreen(
  frame: HTMLElement | null,
  video: HTMLVideoElement | null,
) {
  if (document.fullscreenElement) {
    void document.exitFullscreen();
  } else if (frame?.requestFullscreen) {
    // The frame, not the video, so the controls and subtitles come along.
    void frame.requestFullscreen().catch(() => {});
  } else {
    // iPhone can only fill the screen with the video itself.
    (video as IPhoneVideo | null)?.webkitEnterFullscreen?.();
  }
}
