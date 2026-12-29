import { placeShots, sceneShots, type Place, type Scene, type Shot, type Tour } from "./shots";

/** Which view of the island the current page wants. Pages set it (see SetView); the one shared island listens. */
export type View = Scene | "home";

let view: View | null = null;
let place: Place | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((f) => f());

export const setView = (next: View) => {
  view = next;
  place = null;
  tell();
};
export const setPlace = (next: Place | null) => {
  if (next === place) return;
  place = next;
  tell();
};
/** null until the first page has said what it wants, and "home" for the wandering view of the whole island. */
export const currentShot = (): Shot | Tour | "home" | null =>
  place ? placeShots[place] : view === "home" ? "home" : view ? sceneShots[view] : null;
export const onViewChange = (f: () => void) => {
  listeners.add(f);
  return () => void listeners.delete(f);
};
