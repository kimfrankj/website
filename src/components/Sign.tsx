import Link from "next/link";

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
};

/** A white sign on a post, like the place names on the island. Signs go in a <ul className="signs">. */
export function Sign({ title, note, kicker, href, now, titleAs: Title = "p" }: Props) {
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
      {!href ? <div className={className}>{face}</div>
        : href.startsWith("/") ? <Link href={href} className={className}>{face}</Link>
        : <a href={href} rel="me noopener" className={className}>{face}</a>}
    </li>
  );
}
