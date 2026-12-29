import Image, { type StaticImageData } from "next/image";
import type { Place } from "./island/shots";
import academy from "./scenes/place-academy.webp";
import building from "./scenes/place-building.webp";
import houston from "./scenes/place-houston.webp";
import stanford from "./scenes/place-stanford.webp";
import underwater from "./scenes/place-underwater.webp";
import yale from "./scenes/place-yale.webp";

/** The island seen up close at each place, with the part to keep in view on tall screens. */
const views = {
  building: [building, "61% 50%"],
  yale: [yale, "61% 50%"],
  stanford: [stanford, "61% 50%"],
  underwater: [underwater, "61% 50%"],
  academy: [academy, "61% 50%"],
  houston: [houston, "61% 50%"],
} satisfies Record<Place, [StaticImageData, string]>;

/** Stand-ins for the moving island where it isn't running. Hidden until the sign with the same `place` is hovered, focused or tapped (see "Place views" in globals.css). */
export function PlaceViews() {
  return Object.entries(views).map(([place, [src, keep]]) => (
    <div key={place} className="place-view" data-view={place}>
      <Image src={src} alt="" fill sizes="(max-aspect-ratio: 1/1) 160vh, 100vw" style={{ objectPosition: keep }} />
    </div>
  ));
}
