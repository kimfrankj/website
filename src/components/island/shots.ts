/** A fixed spot for the island's camera. The place pictures in components/scenes were taken from these same spots. */
export type Shot = {
  /** Where the camera is. */
  p: [number, number, number];
  /** What it looks at. */
  l: [number, number, number];
  /** Field of view in degrees (48 if left out). */
  f?: number;
  /** On tall screens, which part of the wide picture stays in view: 0 is its left edge, 1 its right. */
  keep?: number;
  /** p and l are measured from the submarine, which moves. */
  follow?: "submarine";
};

/** Not a fixed spot but a slow flight around the whole island. */
export type Tour = { tour: true };

/** What plays behind the pages: the tour, or for "page not found" a view of open water. */
export const sceneShots = {
  tour: { tour: true },
  sea: { p: [-5, 26, 175], l: [-34, 20, 60], keep: 0.24 },
} satisfies Record<string, Shot | Tour>;
export type Scene = keyof typeof sceneShots;

/** The places on the About page's signs. */
export const placeShots = {
  building: { p: [24, 18, 78], l: [-1, 10, 44], keep: 0.78 },
  yale: { p: [44, 32, 2], l: [21.5, 13, -32], f: 46, keep: 0.74 },
  stanford: { p: [-30, 30, 46], l: [-66, 13, 4], keep: 0.66 },
  underwater: { p: [-0.8, 9, 24.3], l: [-19.8, 7, -2.7], keep: 0.72, follow: "submarine" },
  houston: { p: [6, 22, 76], l: [-28, 11, 36], keep: 0.68 },
} satisfies Record<string, Shot>;
export type Place = keyof typeof placeShots;
