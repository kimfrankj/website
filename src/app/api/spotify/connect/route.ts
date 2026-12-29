import { randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, cookieValid } from "@/lib/auth";
import { REDIRECT_URI, SCOPES, STATE_COOKIE } from "@/lib/spotify";

/** One-time setup, behind the site password: sends Frank to Spotify to allow reading what's playing. */
export async function GET(request: NextRequest) {
  if (!cookieValid(request.cookies.get(COOKIE)?.value)) {
    return NextResponse.redirect(new URL("/unlock?next=/api/spotify/connect", request.nextUrl));
  }
  const id = process.env.SPOTIFY_CLIENT_ID;
  if (!id || !process.env.SPOTIFY_CLIENT_SECRET) {
    return new NextResponse("Set SPOTIFY_CLIENT_ID and SPOTIFY_CLIENT_SECRET in Vercel first, then redeploy.", { status: 503 });
  }
  const state = randomBytes(16).toString("hex");
  const url = new URL("https://accounts.spotify.com/authorize");
  url.search = new URLSearchParams({ response_type: "code", client_id: id, scope: SCOPES, redirect_uri: REDIRECT_URI, state }).toString();
  const res = NextResponse.redirect(url);
  res.headers.set("Cache-Control", "no-store");
  res.cookies.set(STATE_COOKIE, state, { httpOnly: true, secure: true, sameSite: "lax", path: "/api/spotify", maxAge: 600 });
  return res;
}
