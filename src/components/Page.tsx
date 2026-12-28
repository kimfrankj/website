import Image from "next/image";
import { Footer } from "@/components/Footer";
import { Masthead } from "@/components/Masthead";
import about from "./scenes/about.webp";
import contact from "./scenes/contact.webp";
import projects from "./scenes/projects.webp";
import writing from "./scenes/writing.webp";

/** Stills of the home page's island, one corner per section (./scenes). `keep` is the part kept in view on tall screens. */
const scenes = {
  about: { src: about, keep: "56% 50%" },
  projects: { src: projects, keep: "72% 50%" },
  writing: { src: writing, keep: "58% 50%" },
  contact: { src: contact, keep: "24% 50%" },
};
export type Scene = keyof typeof scenes;

/** Every page except the home page: a corner of the island fixed behind it, the masthead, the content, the footer. */
export function Page({
  scene,
  title,
  current,
  titleAs,
  views,
  children,
}: {
  scene: Scene;
  title: string;
  current?: string;
  titleAs?: "h1" | "p";
  /** More pictures laid over the backdrop, see PlaceViews. */
  views?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="page">
      <div className="backdrop" aria-hidden="true">
        <Image src={scenes[scene].src} alt="" fill priority sizes="(max-aspect-ratio: 1/1) 160vh, 100vw" style={{ objectPosition: scenes[scene].keep }} />
        {views}
      </div>
      <Masthead title={title} current={current} titleAs={titleAs} />
      <div className="page-body">{children}</div>
      <Footer />
    </div>
  );
}
