import Image, { type StaticImageData } from "next/image";
import { Footer } from "@/components/Footer";
import { SetView } from "@/components/island/SetView";
import type { Scene } from "@/components/island/shots";
import { Masthead } from "@/components/Masthead";
import sea from "./scenes/sea.webp";
import tour from "./scenes/tour.webp";

/**
 * Shown until the moving island behind the page is ready, and kept where 3D can't run. `keep` is the part kept
 * in view on tall screens.
 */
const stills: Record<Scene, { src: StaticImageData; keep: string }> = {
  tour: { src: tour, keep: "62% 50%" },
  sea: { src: sea, keep: "24% 50%" },
};

/** Every page except the home page: an aerial tour of the island behind it, the masthead, the content, the footer. */
export function Page({
  scene = "tour",
  title,
  current,
  titleAs,
  views,
  children,
}: {
  scene?: Scene;
  title: string;
  current?: string;
  titleAs?: "h1" | "p";
  /** More pictures laid over the backdrop, see PlaceViews. */
  views?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="page">
      <SetView view={scene} />
      <div className="backdrop" aria-hidden="true">
        <Image src={stills[scene].src} alt="" fill priority sizes="(max-aspect-ratio: 1/1) 160vh, 100vw" style={{ objectPosition: stills[scene].keep }} />
        {views}
      </div>
      <Masthead title={title} current={current} titleAs={titleAs} />
      <div className="page-body">{children}</div>
      <Footer />
    </div>
  );
}
