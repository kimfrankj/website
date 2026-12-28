import Image from "next/image";
import { Footer } from "@/components/Footer";
import { Masthead } from "@/components/Masthead";

/** Stills of the home page's island, one corner per section (public/scenes). The value is the part kept in view on tall screens. */
const scenes = { about: "72% 50%", projects: "86% 50%", writing: "82% 50%", contact: "68% 50%" };
export type Scene = keyof typeof scenes;

/** Every page except the home page: a corner of the island fixed behind it, the masthead, the content, the footer. */
export function Page({
  scene,
  title,
  current,
  titleAs,
  children,
}: {
  scene: Scene;
  title: string;
  current?: string;
  titleAs?: "h1" | "p";
  children: React.ReactNode;
}) {
  return (
    <div className="page">
      <div className="backdrop" aria-hidden="true">
        <Image src={`/scenes/${scene}.webp`} alt="" fill priority sizes="(max-aspect-ratio: 1/1) 160vh, 100vw" style={{ objectPosition: scenes[scene] }} />
      </div>
      <Masthead title={title} current={current} titleAs={titleAs} />
      <div className="page-body">{children}</div>
      <Footer />
    </div>
  );
}
