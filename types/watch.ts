import type { Locale } from "@/lib/i18n/config";

export type VideoSource = {
  src: string;
  /** MIME type with codecs, so the browser can say whether it plays it. */
  type: string;
};

/** One picture size, in each format it is offered in, preferred first. */
export type VideoQuality = { height: number; sources: VideoSource[] };

/** A named part of the video, set by the admin. */
export type Chapter = { startSeconds: number; title: string };

export type SubtitleTrack = { lang: Locale; src: string };

export type LessonVideo = {
  durationSeconds: number;
  /** The picture shown before the video is there. */
  poster: string;
  /** Largest first. */
  qualities: VideoQuality[];
  subtitles: SubtitleTrack[];
  chapters: Chapter[];
  /** null unless the admin made this video downloadable. */
  downloadUrl: string | null;
};

export type LessonFile = {
  id: string;
  name: string;
  sizeBytes: number;
  url: string;
};

export type Lesson = {
  id: string;
  /** null when the person may not watch it. */
  video: LessonVideo | null;
  files: LessonFile[];
};

export type LessonErrorCode = "not_found";
