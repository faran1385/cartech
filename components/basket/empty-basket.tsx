import type { Ref } from "react";
import { SceneMessage } from "@/components/character/scene-message";
import { Button } from "@/components/ui/button";
import type { BasketContent } from "@/lib/i18n/server";
import { EmptyBasketScene } from "./empty-scene/empty-basket-scene";

type Props = {
  href: string;
  text: BasketContent["empty"];
  /** Takes focus when the last course is removed. */
  titleRef?: Ref<HTMLHeadingElement>;
};

export function EmptyBasket({ href, text, titleRef }: Props) {
  return (
    <SceneMessage
      scene={<EmptyBasketScene />}
      title={text.title}
      titleRef={titleRef}
      action={
        <Button href={href} className="h-[52px] px-6 font-bold">
          {text.action}
        </Button>
      }
    >
      {text.text}
    </SceneMessage>
  );
}
