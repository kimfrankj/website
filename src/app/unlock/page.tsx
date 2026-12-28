import type { Metadata } from "next";
import { safeNext } from "@/lib/auth";
import { Page } from "@/components/Page";

export const metadata: Metadata = {
  title: "Private",
  robots: { index: false, follow: false },
};

export default async function Unlock({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const { next, error } = await searchParams;
  // Title the page after where the visitor was headed
  const target = safeNext(next);
  const title = target.startsWith("/writing") || target.startsWith("/feed") ? "Writing" : target.startsWith("/projects") ? "Projects" : "Private";

  const writing = title === "Writing";

  return (
    <Page scene={writing ? "writing" : "projects"} title={title} current={title === "Private" ? undefined : writing ? "/writing" : "/projects"}>
      <form action="/api/unlock" method="post" className="unlock">
        <input type="hidden" name="next" value={target} />
        <label htmlFor="password">Password</label>
        <div>
          <input
            id="password"
            name="password"
            type="password"
            required
            autoFocus
            autoComplete="current-password"
            aria-describedby={error ? "pw-error" : undefined}
            aria-invalid={error ? true : undefined}
          />
          <button type="submit">Enter</button>
        </div>
        {error && <p id="pw-error" role="alert">That password didn’t work.</p>}
      </form>
    </Page>
  );
}
