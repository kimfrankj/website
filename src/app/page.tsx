import { SetView } from "@/components/island/SetView";
import { Masthead } from "@/components/Masthead";
import { site } from "@/lib/site";

/** One screen of words over the island, which lives in the layout behind every page. */
export default function Home() {
  return (
    <section className="home">
      <SetView view="home" />
      <Masthead title="Welcome to Frank’s world" current="/" />
      <ul className="contact" aria-label="Contact">
        <li><a href={`mailto:${site.email}`}>Email</a></li>
        <li><a href={site.links.linkedin} target="_blank" rel="me noopener noreferrer">LinkedIn</a></li>
      </ul>
    </section>
  );
}
