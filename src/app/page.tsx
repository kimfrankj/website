import { SetView } from "@/components/island/SetView";
import { Masthead } from "@/components/Masthead";

/** One screen of words over the island, which lives in the layout behind every page. */
export default function Home() {
  return (
    <section className="home">
      <SetView view="home" />
      <Masthead title="Welcome to Frank’s world" current="/" />
    </section>
  );
}
