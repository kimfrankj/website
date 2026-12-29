import type { Shot, Tour } from "./shots";
import type { ThingId } from "./wiki";

export type PlaceId = "yale" | "stan" | "bld" | "hou" | "nav";

export function mountIsland(
  host: HTMLElement,
  labels: Record<PlaceId, HTMLElement>,
  shot?: Shot | Tour | null,
  links?: Partial<Record<ThingId, HTMLAnchorElement>>,
): { show: (shot: Shot | Tour | null) => void; unmount: () => void };
