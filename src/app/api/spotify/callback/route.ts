import { NextResponse, type NextRequest } from "next/server";
import { COOKIE, cookieValid } from "@/lib/auth";
import { REDIRECT_URI, requestToken, STATE_COOKIE } from "@/lib/spotify";

/** Spotify returns here after /api/spotify/connect. Shows the refresh token once, to be saved in Vercel; it is not kept or logged. */
export async function GET(request: NextRequest) {
  const text = (body: string, status = 200) => {
    const res = new NextResponse(body, {
      status,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex" },
    });
    res.cookies.set(STATE_COOKIE, "", { path: "/api/spotify", maxAge: 0 });
    return res;
  };
  if (!cookieValid(request.cookies.get(COOKIE)?.value)) return text("Not allowed.", 403);
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");
  const state = request.cookies.get(STATE_COOKIE)?.value;
  if (!code || !state || searchParams.get("state") !== state) return text("Spotify didn't connect. Start again at /api/spotify/connect.", 400);
  try {
    const token = await requestToken({ grant_type: "authorization_code", code, redirect_uri: REDIRECT_URI });
    if (!token?.refresh_token) return text("Spotify sent no refresh token. Start again at /api/spotify/connect.", 502);
    return text(`Connected. In Vercel, add an environment variable named SPOTIFY_REFRESH_TOKEN with this value, then redeploy. Keep it private.\n\n${token.refresh_token}\n`);
  } catch (error) {
    console.error("Could not connect Spotify", error);
    return text("Spotify refused the connection. Check the app's client ID, secret and redirect address, then start again.", 502);
  }
}
