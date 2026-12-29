import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Rubik } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { site } from "@/lib/site";
import { Island } from "@/components/island/Island";
import { IslandLinks } from "@/components/island/IslandLinks";
import { Contact } from "@/components/Contact";
import { ScrollPages } from "@/components/ScrollPages";
import "./globals.css";

const rubik = Rubik({ subsets: ["latin"], variable: "--font-rubik", display: "swap" });

const defaultTitle = `${site.name} · Yale Law, Stanford GSB`;

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: defaultTitle, template: `%s · ${site.name}` },
  description: site.description,
  alternates: { canonical: "./" },
  openGraph: { title: defaultTitle, description: site.description, siteName: site.name, type: "website", locale: "en_US" },
  twitter: { card: "summary_large_image", title: defaultTitle, description: site.description },
};

// Tells search engines who the site is about, so "Frank Kim" searches can match it to this person.
const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: site.name,
  alternateName: ["Francis Kim"],
  url: site.url,
  jobTitle: "JD Candidate, Yale Law School",
  affiliation: { "@type": "CollegeOrUniversity", name: "Yale Law School" },
  alumniOf: [
    { "@type": "CollegeOrUniversity", name: "Stanford Graduate School of Business" },
    { "@type": "CollegeOrUniversity", name: "United States Naval Academy" },
  ],
  award: "Knight-Hennessy Scholar",
  sameAs: [site.links.linkedin],
};

export const viewport: Viewport = {
  themeColor: "#a9e4fb",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={rubik.variable}>
      <body className="flex min-h-dvh flex-col">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd).replace(/</g, "\\u003c") }} />
        <a href="#main" className="skip">Skip to content</a>
        <Island />
        <main id="main" className="relative z-[1] flex flex-1 flex-col">{children}
<IslandLinks /></main>
        <Contact />
        <Suspense fallback={null}><ScrollPages /></Suspense>
        <Analytics />
      </body>
    </html>
  );
}
