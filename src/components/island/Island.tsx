"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import type { PlaceId } from "./scene";
import { currentShot, onViewChange } from "./view";
import type { ThingId } from "./wiki";
import styles from "./Island.module.css";

/** The only labelled spots: places Frank has lived in or been at, and what's being built now. */
const places: { id: PlaceId; name: string; note?: string }[] = [
  { id: "bld", name: "Building now", note: "LegalTech startup" },
  { id: "yale", name: "Yale Law School", note: "New Haven" },
  { id: "stan", name: "Stanford GSB", note: "Palo Alto" },
  { id: "nav", name: "Naval Academy", note: "Annapolis" },
  { id: "hou", name: "Houston" },
];

const description =
  "A small blocky island seen from above: New York with the Empire State Building, Two Manhattan West, the federal courthouse tower at 500 Pearl Street and a corner of West Village townhouses, three campuses, a tall domed tower behind one of them, a columned courthouse, a data center, a submarine base, a tennis court with a hot tub and sauna below it, a snowy ski mountain with a chairlift and an après-ski deck, a mountain range with two hikers and a camper on the Pacific Crest Trail, a rave on its own white-washed island, a dive boat with divers and sea animals, a rocket pad beside a longhorn ranch, a coffee and matcha study shop, a startup yard with a garage, a pitch board and a giant light bulb in front of a courthouse going up, a pumpjack, a Korean garden with a ginkgo tree and a hanok, a nuclear power plant, and a port crane. On the east shore is a beach like Newport's, with a pier, a Ferris wheel, cottages and surfers. The Golden Gate Bridge runs out from the west shore, Oahu sits offshore with Diamond Head, a green glass condo tower, a blue one with a white crown, and a house on the ridge, and a submarine cruises past.";

/**
 * The living island, once for the whole site: it stays put behind every page while the camera flies from one
 * page's view to the next. The 3D code is loaded after the page, so the words show straight away; until it is
 * ready (or where there is no WebGL) the home page shows sky or a still picture, and other pages show their own
 * still (see Page). The labels are real text, shown on the home page only.
 */
export function Island() {
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<Partial<Record<PlaceId, HTMLElement>>>({});
  const zoom = useRef<(by: number) => void>(undefined);
  const [state, setState] = useState<"loading" | "on" | "failed">("loading");
  const home = usePathname() === "/";

  useEffect(() => {
    let gone = false;
    let stop: (() => void) | undefined;
    const root = document.documentElement;
    import("./scene")
      .then(({ mountIsland }) => {
        if (gone || !host.current) return;
        const links: Partial<Record<ThingId, HTMLAnchorElement>> = {};
        for (const a of document.querySelectorAll<HTMLAnchorElement>("a[data-thing]")) links[a.dataset.thing as ThingId] = a;
        const shot = () => {
          const s = currentShot();
          return s === "home" ? null : s;
        };
        const island = mountIsland(host.current, labels.current as Record<PlaceId, HTMLElement>, shot(), links);
        zoom.current = island.zoom;
        const off = onViewChange(() => island.show(shot()));
        stop = () => {
          off();
          island.unmount();
          delete root.dataset.island;
        };
        root.dataset.island = "on";
        setState("on");
      })
      .catch((error) => {
        console.error("The island could not be drawn", error);
        if (!gone) setState("failed");
      });
    return () => {
      gone = true;
      stop?.();
    };
  }, []);

  return (
    <div className={styles.island} data-state={state} data-home={home || undefined}>
      <div ref={host} role="img" aria-label={description} aria-hidden={!home} className={styles.scene} />
      <ul aria-label="Places" aria-hidden={!home} className={styles.places}>
        {places.map(({ id, name, note }) => (
          <li
            key={id}
            ref={(el) => {
              if (el) labels.current[id] = el;
            }}
            className={`${styles.place} ${id === "bld" ? styles.now : ""}`}
          >
            <b>{name}</b>
            {note && <span>{note}</span>}
          </li>
        ))}
      </ul>
      {home && state === "on" && (
        <div role="group" aria-label="Zoom the island" className={styles.zoom}>
          <button type="button" aria-label="Zoom in" onClick={() => zoom.current?.(1.9)}>+</button>
          <button type="button" aria-label="Zoom out" className={styles.out} onClick={() => zoom.current?.(1 / 1.9)}>−</button>
        </div>
      )}
    </div>
  );
}
