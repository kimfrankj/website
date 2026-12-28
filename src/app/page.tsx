import { Island } from "@/components/island/Island";
import { Masthead } from "@/components/Masthead";

export default function Home() {
  return (
    <section className="home">
      <Island />
      <Masthead title="Welcome to my world" current="/" />
    </section>
  );
}
