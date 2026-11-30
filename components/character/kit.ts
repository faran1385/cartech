import { n, screen, type Vec } from "./math";

/** Tools to change the parts of a scene's drawing. */
export function createKit(svg: Element) {
  const found = new Map<string, Element[]>();
  /** Every element marked data-p="name". */
  const parts = (name: string) => {
    let list = found.get(name);
    if (!list) {
      list = [...svg.querySelectorAll(`[data-p="${name}"]`)];
      found.set(name, list);
    }
    return list;
  };
  const set = (name: string, values: Record<string, string | number>) => {
    for (const element of parts(name)) {
      for (const [key, value] of Object.entries(values)) {
        element.setAttribute(key, String(value));
      }
    }
  };
  const show = (name: string, visible: boolean) =>
    set(name, { display: visible ? "inline" : "none" });
  const circle = (name: string, v: Vec, r?: number) => {
    const [cx, cy] = screen(v);
    set(name, { cx: n(cx), cy: n(cy), ...(r === undefined ? {} : { r }) });
  };

  return { parts, set, show, circle };
}

export type Kit = ReturnType<typeof createKit>;
