import { Page } from "@/components/Page";
import { Sign } from "@/components/Sign";

export default function NotFound() {
  return (
    <Page scene="contact" title="Lost at sea">
      <ul className="signs"><Sign title="This page doesn’t exist" note="Back to the island" href="/" /></ul>
    </Page>
  );
}
