import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { Sign } from "@/components/Sign";

export const metadata: Metadata = {
  title: "About",
  description: "About Frank Kim.",
};

export default function About() {
  return (
    <Page scene="about" title="About" current="/about">
      <ul className="signs">
        {/* The ellipsis types itself out over and over */}
        <Sign now title={<>Building something<span className="typing"><span>.</span><span>.</span><span>.</span></span></>} />
        <Sign kicker="Currently" title="Yale Law School" note="New Haven & New York" />
        <Sign kicker="Previously" title="Stanford GSB" note="Palo Alto" />
        <Sign kicker="Previously" title="Underwater" note="Pacific Ocean" />
      </ul>
    </Page>
  );
}
