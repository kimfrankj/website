import { formatDate, type Post } from "@/lib/content";
import { Sign } from "./Sign";

/** One essay in the Writing list. */
export function PostRow({ post }: { post: Post }) {
  return (
    <Sign
      href={`/writing/${post.slug}`}
      titleAs="h2"
      title={post.title}
      note={<><time dateTime={post.date.toISOString()}>{formatDate(post.date)}</time> · {post.readingMinutes} min</>}
    />
  );
}
