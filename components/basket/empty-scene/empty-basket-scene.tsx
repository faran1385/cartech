"use client";

import { Effects, Figure, Shadow } from "@/components/character/figure";
import { FLOOR } from "@/components/character/math";
import {
  ScenePlayer,
  type SceneSource,
} from "@/components/character/scene-player";
import { CartBack, CartFront } from "./cart";

const source: SceneSource = {
  animate: async () => (await import("./scene")).createScene,
  still: async () => (await import("./still")).drawStill,
};

/** He looks for something in his cart, and finds it empty. */
export function EmptyBasketScene() {
  return (
    <ScenePlayer source={source}>
      <g className="fill-surface">
        <ellipse data-p="cartShadow" cy={FLOOR + 3} rx="52" ry="5" />
        <Shadow />
      </g>
      <CartBack />
      <Figure />
      <CartFront />
      <Effects />
    </ScenePlayer>
  );
}
