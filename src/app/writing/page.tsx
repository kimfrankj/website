import type { Metadata } from "next";
import { getPosts } from "@/lib/content";
import { Page } from "@/components/Page";
import { Sign } from "@/components/Sign";
import { PostRow } from "@/components/PostRow";

export const metadata: Metadata = {
  title: "Writing",
  description: "Essays and articles by Frank Kim.",
};

export default function Writing() {
  const posts = getPosts();

  return (
    <Page scene="writing" title="Writing" current="/writing">
      <ul className="signs">
        {posts.length === 0 ? <Sign title="Coming soon" /> : posts.map((p) => <PostRow key={p.slug} post={p} />)}
      </ul>
    </Page>
  );
}
