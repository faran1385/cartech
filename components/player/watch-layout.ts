/**
 * The watch page: one column on phones and narrow windows (player, lesson,
 * content, comments); from 1100px the course content sits beside the others.
 */
export const watchGridClass =
  // Comments scroll to below the stuck player on phones.
  "[--scroll-offset:56.25vw] md:[--scroll-offset:0px] " +
  "mx-auto flex w-full max-w-[1440px] flex-col md:px-8 md:pt-6 md:pb-24 min-[68.75rem]:grid min-[68.75rem]:grid-cols-[minmax(0,1fr)_400px] min-[68.75rem]:grid-rows-[auto_auto_1fr] min-[68.75rem]:gap-x-10 min-[68.75rem]:[grid-template-areas:'player_aside'_'lesson_aside'_'comments_aside']";

/** On phones the player stays at the top, unless the screen is too short. */
export const playerAreaClass =
  "w-full min-w-0 [grid-area:player] max-md:z-30 max-md:[@media(min-height:520px)]:sticky max-md:[@media(min-height:520px)]:top-0";

export const lessonAreaClass = "min-w-0 px-6 [grid-area:lesson] md:px-0";
