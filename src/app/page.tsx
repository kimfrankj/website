import type { Viewport } from "next";
import Link from "next/link";
import { Rubik } from "next/font/google";
import { Island } from "@/components/island/Island";
import { nav, site } from "@/lib/site";

const rubik = Rubik({ subsets: ["latin"], display: "swap" });

export const viewport: Viewport = { themeColor: "#a9e4fb" };

export default function Home() {
  return (
    <section className={`home ${rubik.className}`}>
      <Island />
      <div className="home-head">
        <h1>{site.name}</h1>
        <nav aria-label="Primary">
          <ul>
            {nav.filter((n) => n.href !== "/").map((n) => (
              <li key={n.href}><Link href={n.href}>{n.label}</Link></li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
