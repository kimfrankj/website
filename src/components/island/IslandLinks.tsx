"use client";

import { usePathname } from "next/navigation";
import styles from "./Island.module.css";
import { things } from "./wiki";

/**
 * One link per thing on the island, for the home page. Each stays hidden until the cursor, a tap or the Tab key
 * is on its thing; then the scene adds "on" and pins it there. They come after the page, so the menu is
 * reached first.
 */
export function IslandLinks() {
  const home = usePathname() === "/";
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
    </nav>
  );
}
