"use client";

import { useEffect } from "react";
import { placeShots, type Place } from "./shots";
import { setPlace, setView, type View } from "./view";

const placeOf = (target: EventTarget | null) => {
  const name = target instanceof Element ? target.closest<HTMLElement>("[data-place]")?.dataset.place : undefined;
  return name && name in placeShots ? (name as Place) : null;
};

/**
 * Points the island behind the page at this page's view. While the page is open, a sign with `data-place`
 * turns it to that place when hovered, focused or tapped.
 */
export function SetView({ view }: { view: View }) {
  useEffect(() => {
    setView(view);
    const stop = new AbortController();
    const { signal } = stop;
    let hovered: Place | null = null;
    let focused: Place | null = null;
    const update = () => setPlace(hovered ?? focused);
    document.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse") return;
      hovered = placeOf(e.target);
      update();
    }, { signal });
    document.documentElement.addEventListener("pointerleave", () => { hovered = null; update(); }, { signal });
    document.addEventListener("focusin", (e) => { focused = placeOf(e.target); update(); }, { signal });
    document.addEventListener("focusout", (e) => { focused = placeOf(e.relatedTarget); update(); }, { signal });
    return () => stop.abort();
  }, [view]);
  return null;
}
