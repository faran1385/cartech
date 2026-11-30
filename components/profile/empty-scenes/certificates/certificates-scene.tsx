"use client";

import { Effects, Figure, Shadow } from "@/components/character/figure";
import {
  ScenePlayer,
  type SceneSource,
} from "@/components/character/scene-player";
import { Frame, Hammer, Marks, Nail, Shadows } from "./props";

const source: SceneSource = {
  animate: async () => (await import("./scene")).createScene,
  still: async () => (await import("./still")).drawStill,
};

/** He hangs a frame with pride, then notices there is nothing in it. */
export function CertificatesScene() {
  return (
    <ScenePlayer source={source}>
      <g data-p="stage">
        <Shadows />
        <g className="fill-surface">
          <Shadow />
        </g>
        <Nail />
        <Frame />
        <Hammer layer="hammerBack" />
        <Figure />
        <Hammer layer="hammerFront" />
        <Marks />
        <Effects />
      </g>
    </ScenePlayer>
  );
}
