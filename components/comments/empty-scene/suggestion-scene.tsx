"use client";

import { Effects, Figure, Shadow } from "@/components/character/figure";
import {
  ScenePlayer,
  type SceneSource,
} from "@/components/character/scene-player";
import { Box, Dust, Marks, Note, Shadows, Stand, Torch } from "./props";

const source: SceneSource = {
  animate: async () => (await import("./scene")).createScene,
  still: async () => (await import("./still")).drawStill,
};

/** He finds the suggestion box empty, then posts the first note himself. */
export function SuggestionScene() {
  return (
    <ScenePlayer source={source}>
      <g data-p="stage">
        <Shadows />
        <g className="fill-surface">
          <Shadow />
        </g>
        <Stand />
        <Note />
        <Box />
        <Figure />
        <Torch />
        <Dust />
        <Marks />
        <Effects />
      </g>
    </ScenePlayer>
  );
}
