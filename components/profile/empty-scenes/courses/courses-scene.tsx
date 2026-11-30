"use client";

import { Effects, Figure, Shadow } from "@/components/character/figure";
import {
  ScenePlayer,
  type SceneSource,
} from "@/components/character/scene-player";
import { Marks, Plug, Remote, Screen, Shadows, Stool } from "./props";

const source: SceneSource = {
  animate: async () => (await import("./scene")).createScene,
  still: async () => (await import("./still")).drawStill,
};

/** He sits down to watch something, and there is nothing to watch. */
export function CoursesScene() {
  return (
    <ScenePlayer source={source}>
      <g data-p="stage">
        {/* The remote lands far to the left: this keeps the group centred. */}
        <g transform="translate(-16 0)">
          <Shadows />
          <g className="fill-surface">
            <Shadow />
          </g>
          <Screen layer="screenBack" />
          <Stool layer="stoolBack" />
          <Figure />
          <Stool layer="stoolFront" />
          <Remote />
          <Plug />
          <Screen layer="screenFront" />
          <Marks />
          <Effects />
        </g>
      </g>
    </ScenePlayer>
  );
}
