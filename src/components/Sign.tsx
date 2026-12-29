import Link from "next/link";
import type { Place } from "./island/shots";

type Props = {
  title: React.ReactNode;
  note?: React.ReactNode;
  /** Small line above the title. */
  kicker?: React.ReactNode;
  /** Makes the whole sign a link. */
  href?: string;
  /** Yellow, like "Building now" on the island. */
  now?: boolean;
  titleAs?: "h2" | "p";
  /** Hovering, focusing or tapping the sign turns the page's backdrop to this place (see island/SetView). */
  place?: Place;
};

/** A white sign on a post, like the place names on the island. Signs go in a <ul className="signs">. */
export function Sign({ title, note, kicker, href, now, place, titleAs: Title = "p" }: Props) {
  const face = (
    <>
      {kicker && <span className="sign-note">{kicker}</span>}
      <Title className="sign-title">{title}</Title>
      {note && <span className="sign-note">{note}</span>}
    </>
  );
  const className = `sign ${now ? "sign-now" : ""}`;
  return (
    <li>
      {!href ? <div className={className} data-place={place} tabIndex={place && 0}>{face}</div>
        : href.startsWith("/") ? <Link href={href} className={className}>{face}</Link>
        : <a href={href} rel="me noopener" className={className}>{face}</a>}
    </li>
  );
}
