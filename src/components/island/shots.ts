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
  /** p and l are measured from the submarine and turn with it: ahead, up, and to its right. */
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

/** The places on the About page's signs, seen from the street at about eye level. */
export const placeShots = {
  building: { p: [13.4, 4.6, 64], l: [13.2, 6.8, 42], f: 56, keep: 0.6 },
  yale: { p: [25.6, 4.6, -19.2], l: [31.2, 10.4, -37], f: 68, keep: 0.62 },
  stanford: { p: [-21.5, 7.8, 4.4], l: [-46, 7.4, 10], f: 70, keep: 0.62 },
  underwater: { p: [2, -3.4, 16], l: [-5, -1.2, 0], f: 55, keep: 0.62, follow: "submarine" },
  academy: { p: [54.4, 4.6, 30.6], l: [46.4, 8.4, 12], f: 58, keep: 0.6 },
  houston: { p: [-4.5, 4.4, 67], l: [-17.4, 8.4, 47], f: 55, keep: 0.6 },
} satisfies Record<string, Shot>;
export type Place = keyof typeof placeShots;
