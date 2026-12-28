import type { Metadata } from "next";
import { Page } from "@/components/Page";
import { PlaceViews } from "@/components/PlaceViews";
import { Sign } from "@/components/Sign";

export const metadata: Metadata = {
  title: "About",
  description: "About Frank Kim.",
};

export default function About() {
  return (
    <Page scene="about" title="About" current="/about" views={<PlaceViews />}>
      <ul className="signs signs-tight">
        {/* The ellipsis types itself out over and over */}
        <Sign now place="building" title={<>Building something<span className="typing"><span>.</span><span>.</span><span>.</span></span></>} />
        <Sign kicker="Currently" place="yale" title="Yale Law School" note="New Haven & New York" />
        <Sign kicker="Previously" place="stanford" title="Stanford GSB" note="Palo Alto" />
        <Sign kicker="Previously" place="underwater" title="Underwater" note="Pacific Ocean" />
        <Sign kicker="Hometown" place="houston" title="Houston" note="Texas" />
      </ul>
    </Page>
  );
}
