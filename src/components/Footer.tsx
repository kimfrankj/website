import { site, isPlaceholder } from "@/lib/site";

export function Footer() {
  const links = Object.entries(site.links).filter(([, v]) => !isPlaceholder(v));
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} {site.name}</p>
      <ul>
        <li><a href={`mailto:${site.email}`} className="link">Email</a></li>
        {links.map(([name, href]) => (
          <li key={name}><a href={href} className="link capitalize" rel="me noopener">{name === "linkedin" ? "LinkedIn" : name}</a></li>
        ))}
      </ul>
    </footer>
  );
}
