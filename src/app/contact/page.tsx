import type { Metadata } from "next";
import { site, isPlaceholder } from "@/lib/site";
import { Page } from "@/components/Page";
import { Sign } from "@/components/Sign";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Frank Kim.",
};

export default function Contact() {
  // [what the link says, where it goes]: each link is simply named, not spelled out as an address
  const all: [string, string][] = [
    ["Email", `mailto:${site.email}`],
    ["LinkedIn", site.links.linkedin],
    ["X", site.links.x],
  ];

  return (
    <Page scene="contact" title="Contact" current="/contact">
      <ul className="signs">
        {all.filter(([, href]) => !isPlaceholder(href)).map(([text, href]) => <Sign key={href} title={text} href={href} />)}
      </ul>
    </Page>
  );
}
