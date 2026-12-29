import { currentTrack } from "@/lib/spotify";

// Read by the rave on the home page. Shared by all visitors for half a minute, so Spotify isn't asked for each one.
export const dynamic = "force-dynamic";

export async function GET() {
  let track = null;
  try {
    track = await currentTrack();
  } catch (error) {
    console.error("Could not read Spotify", error);
  }
  return Response.json({ track }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=30, stale-while-revalidate=30" } });
}
