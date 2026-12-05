"use client";

import { usePlayerStore } from "@/stores/player";
import { pickQuality } from "./pick-quality";
import { usePlayerApi, usePlayerConfig, useRuntime } from "./player-context";
import { selectCompact } from "./player-runtime";
import { SettingsPanel } from "./settings-panel";
import { useCaptionLang } from "./use-caption-lang";

/** The settings panel, connected to the saved preferences. */
export function SettingsContent() {
  const { locale, text, video, langs } = usePlayerConfig();
  const { changeQuality, closeSettings, miniplayer } = usePlayerApi();
  const small = useRuntime((state) => state.small);
  const compact = useRuntime(selectCompact);
  const chosen = usePlayerStore((state) => state.quality);
  const captionLang = useCaptionLang(langs, locale);
  const captionSize = usePlayerStore((state) => state.captionSize);
  const rate = usePlayerStore((state) => state.rate);
  const setPrefs = usePlayerStore((state) => state.set);

  return (
    <SettingsPanel
      locale={locale}
      text={text}
      qualities={video.qualities.map((item) => item.height)}
      quality={pickQuality(video.qualities, chosen).height}
      onQuality={changeQuality}
      captionLangs={langs}
      captionLang={captionLang}
      onCaptions={(lang) =>
        setPrefs(
          lang
            ? { captionsOn: true, captionLang: lang }
            : { captionsOn: false },
        )
      }
      captionSize={captionSize}
      onCaptionSize={(next) => setPrefs({ captionSize: next })}
      extras={
        compact
          ? {
              rate,
              onRate: (next) => setPrefs({ rate: next }),
              onMiniplayer: small
                ? undefined
                : () => {
                    closeSettings();
                    miniplayer();
                  },
              downloadUrl: video.downloadUrl,
            }
          : undefined
      }
    />
  );
}
