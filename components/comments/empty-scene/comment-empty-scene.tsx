"use client";

import { Effects, Figure, Shadow } from "@/components/character/figure";
import { FLOOR } from "@/components/character/math";
import {
  ScenePlayer,
  type SceneSource,
} from "@/components/character/scene-player";
import { Mailbox } from "./mailbox";

const source: SceneSource = {
  animate: async () => (await import("./scene")).createScene,
  still: async () => (await import("./still")).drawStill,
};

/** The familiar character finds the comment mailbox empty. */
export function CommentEmptyScene() {
  return (
    <ScenePlayer source={source}>
      <g data-p="stage">
        <g className="fill-surface">
          <Shadow />
          <ellipse cx="316" cy={FLOOR + 3} rx="34" ry="4" />
        </g>
        <Mailbox />
        <Figure />
        <Effects />
        <path
          data-p="pointFinger"
          opacity="0"
          className="stroke-foreground"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      </g>
    </ScenePlayer>
  );
}
