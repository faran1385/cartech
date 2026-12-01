/*
 * The one element the video player lives in. It is moved between the lesson's
 * page and the miniplayer, never rebuilt, so the video carries on. Each move
 * has to happen in one step: a video left out of the page stops.
 */
let node: HTMLDivElement | null = null;
let miniPlace: HTMLElement | null = null;

/** Browser only. */
export function playerNode() {
  if (!node) {
    node = document.createElement("div");
    node.className = "size-full";
  }
  return node;
}

/** Where the player goes when no page is holding it. */
export function setMiniPlace(element: HTMLElement | null) {
  miniPlace = element;
  if (element && node && !node.isConnected) element.append(node);
}

/** Puts the player on the page, in the given place. */
export function placePlayer(place: HTMLElement) {
  place.append(playerNode());
}

/** Takes the player back before its place on a page goes away. */
export function returnPlayer() {
  miniPlace?.append(playerNode());
}
