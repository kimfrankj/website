import Link from "next/link";
import { nav, site } from "@/lib/site";

/**
 * The top of every page, always in the same place: the name, a big title, and the menu.
 * `current` is the section you're in ("/" on the home page, which leaves out its own link).
 * On an article the big title is only the section's name, so `titleAs="p"` leaves the h1 to the article.
 */
export function Masthead({ title, current, titleAs: Title = "h1" }: { title?: string; current?: string; titleAs?: "h1" | "p" }) {
  const home = current === "/";
  return (
    <header className="masthead">
      {home ? <h1 className="masthead-name">{site.name}</h1> : <p className="masthead-name"><Link href="/">{site.name}</Link></p>}
      {title && <Title className="masthead-title">{title}</Title>}
      <nav aria-label="Primary">
        <ul>
          {nav.filter((n) => !home || n.href !== "/").map((n) => (
            <li key={n.href}>
              <Link href={n.href} aria-current={n.href === current ? "page" : undefined}>{n.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
