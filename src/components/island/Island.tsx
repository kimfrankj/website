"use client";

import { useEffect, useRef, useState } from "react";
import type { PlaceId } from "./scene";
import styles from "./Island.module.css";

/** The only labelled spots: places Frank has lived in or been at, and what's being built now. */
const places: { id: PlaceId; name: string; note: string }[] = [
  { id: "bld", name: "Building now", note: "LegalTech startup" },
  { id: "yale", name: "Yale Law School", note: "New Haven" },
  { id: "ny", name: "New York", note: "Currently" },
  { id: "stan", name: "Stanford GSB", note: "Palo Alto" },
  { id: "nav", name: "Naval Academy", note: "Annapolis" },
  { id: "hou", name: "Houston", note: "Born here" },
];

const description =
  "A small blocky island seen from above: a city, three campuses, a tall domed tower behind one of them, a courthouse, a data center, a submarine base, a tennis court, a snowy ski mountain with a chairlift and an après-ski deck, a mountain range with two hikers and a camper on the Pacific Crest Trail, a rave on its own white-washed island, a dive boat with divers and sea animals, a rocket pad beside a longhorn ranch, an office under construction and a container port, with a submarine cruising offshore.";

/**
 * The living island. The 3D code is loaded after the page, so the name and menu show straight away.
 * The labels are real text in the page; without WebGL they sit in a plain list over a still picture.
 */
export function Island() {
  const host = useRef<HTMLDivElement>(null);
  const labels = useRef<Partial<Record<PlaceId, HTMLElement>>>({});
  const [state, setState] = useState<"loading" | "on" | "failed">("loading");

  useEffect(() => {
    let gone = false;
    let unmount: (() => void) | undefined;
    import("./scene")
      .then(({ mountIsland }) => {
        if (gone || !host.current) return;
        unmount = mountIsland(host.current, labels.current as Record<PlaceId, HTMLElement>);
        setState("on");
      })
      .catch((error) => {
        console.error("The island could not be drawn", error);
        if (!gone) setState("failed");
      });
    return () => {
      gone = true;
      unmount?.();
    };
  }, []);

  return (
    <div className={styles.island} data-state={state}>
      <div ref={host} role="img" aria-label={description} className={styles.scene} />
      <ul aria-label="Places" className={styles.places}>
        {places.map(({ id, name, note }) => (
          <li
            key={id}
            ref={(el) => {
              if (el) labels.current[id] = el;
            }}
            className={`${styles.place} ${id === "bld" ? styles.now : ""}`}
          >
            <b>{name}</b>
            <span>{note}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
