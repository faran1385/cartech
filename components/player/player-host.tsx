"use client";

import dynamic from "next/dynamic";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { Locale } from "@/lib/i18n/config";
import { playerNode } from "@/lib/player/stage";
import { useMiniPlayerStore } from "@/stores/mini-player";
import { usePlayerStore } from "@/stores/player";
import { MiniPlayer } from "./mini-player";

// The player is the heaviest part of the site and only works in the browser.
const VideoPlayer = dynamic(() => import("./video-player"), { ssr: false });

/**
 * Owns the site's one video player. It sits in the layout, so changing pages
 * never rebuilds it; it shows on the lesson's page or in the miniplayer.
 */
export function PlayerHost({ locale }: { locale: Locale }) {
  const router = useRouter();
  const pathname = usePathname();
  const session = useMiniPlayerStore((state) => state.session);
  const docked = useMiniPlayerStore((state) => state.docked);
  const [ready, setReady] = useState(false);
  const open = session !== null;

  // Loads the saved preferences and place before the first video.
  useEffect(() => {
    if (!open) return;
    void Promise.resolve(usePlayerStore.persist.rehydrate()).then(() =>
      setReady(true),
    );
  }, [open]);

  /*
   * A miniplayer cannot follow into another language (its words and chapters
   * are in the old one), and the certificate page stands apart from the site.
   */
  const misplaced =
    !!session &&
    !docked &&
    (session.player.locale !== locale ||
      pathname.startsWith(`/${locale}/certificate/`));
  useEffect(() => {
    if (misplaced) useMiniPlayerStore.getState().close();
  }, [misplaced]);

  function switchPlace() {
    if (!session) return;
    if (!docked) return router.push(session.href);
    useMiniPlayerStore.getState().pin();
    router.push(session.courseHref);
  }

  return (
    <>
      <MiniPlayer />
      {session &&
        ready &&
        createPortal(
          <VideoPlayer
            key={session.player.lessonKey}
            {...session.player}
            mini={!docked}
            onMiniplayer={switchPlace}
          />,
          playerNode(),
        )}
    </>
  );
}
