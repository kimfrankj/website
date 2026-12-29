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
    <Page title="About" current="/about" views={<PlaceViews />}>
      <ul className="signs signs-tight">
        <Sign now place="building" title="Building in LegalTech" note="Building the AI operating platform for America’s judicial system" />
        <Sign kicker="Currently" place="yale" title="Yale Law School" note="New Haven & New York" />
        <Sign kicker="Previously" place="stanford" title="Stanford GSB" note="Palo Alto" />
        <Sign kicker="Previously" place="underwater" title="Underwater" note="Pacific Ocean" />
        <Sign kicker="Previously" place="academy" title="U.S. Naval Academy" note="Annapolis" />
        <Sign kicker="Born" place="houston" title="Houston" note="Texas" />
      </ul>
    </Page>
  );
}
