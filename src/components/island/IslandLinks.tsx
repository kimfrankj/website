"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { Track } from "@/lib/spotify";
import styles from "./Island.module.css";
import { things } from "./wiki";

/** What Frank is playing, asked again every minute while the home page is in view. */
function useSpotify(active: boolean) {
  const [track, setTrack] = useState<Track | null>(null);
  useEffect(() => {
    if (!active) return;
    const stop = new AbortController();
    const load = () => {
      if (document.hidden) return;
      fetch("/api/spotify", { signal: stop.signal })
        .then((res) => (res.ok ? res.json() : { track: null }))
        .then((data: { track: Track | null }) => setTrack(data.track))
        .catch(() => {});
    };
    load();
    const timer = setInterval(load, 60_000);
    document.addEventListener("visibilitychange", load, { signal: stop.signal });
    return () => {
      stop.abort();
      clearInterval(timer);
    };
  }, [active]);
  return track;
}

/**
 * One link per thing on the island, for the home page. Each stays hidden until the cursor, a tap or the Tab key
 * is on its thing; then the scene adds "on" and pins it there. They come after the page, so the menu is
 * reached first.
 */
export function IslandLinks() {
  const home = usePathname() === "/";
  const track = useSpotify(home);
  return (
    <nav aria-label="Things on the island" className={styles.links} data-home={home || undefined}>
      {things.map(({ id, name, article }) => (
        <a
          key={id}
          data-thing={id}
          href={`https://en.wikipedia.org/wiki/${article}`}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.thing}
        >
          {name}
        </a>
      ))}
      {/* The rave: without a track it has no address, and the scene leaves it unlinked */}
      <a data-thing="ibiza" href={track?.url} target="_blank" rel="noopener noreferrer" className={styles.thing}>
        {track && `${track.playing ? "Now playing" : "Last played"}: ${track.title}${track.artist && ` by ${track.artist}`}`}
      </a>
    </nav>
  );
}
