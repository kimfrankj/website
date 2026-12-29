import { site } from "@/lib/site";

export function Footer() {
  return (
    <footer className="footer">
      <p>© {new Date().getFullYear()} {site.name}</p>
    </footer>
  );
}
