export type PlaceId = "yale" | "stan" | "ny" | "bld" | "hou" | "nav";

export function mountIsland(host: HTMLElement, labels: Record<PlaceId, HTMLElement>): () => void;
