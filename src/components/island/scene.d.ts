import type { Shot, Tour } from "./shots";

export type PlaceId = "yale" | "stan" | "bld" | "hou" | "nav";

export function mountIsland(
  host: HTMLElement,
  labels: Record<PlaceId, HTMLElement>,
  shot?: Shot | Tour | null,
): { show: (shot: Shot | Tour | null) => void; unmount: () => void };
