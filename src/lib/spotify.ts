import { site } from "./site";

/**
 * What Frank is listening to on Spotify. Needs three environment variables: SPOTIFY_CLIENT_ID and
 * SPOTIFY_CLIENT_SECRET from his Spotify developer app, and SPOTIFY_REFRESH_TOKEN, which
 * /api/spotify/connect hands out once. Without them there is simply no track.
 */
export type Track = { title: string; artist: string; url: string; playing: boolean };

export const SCOPES = "user-read-currently-playing user-read-recently-played";
export const REDIRECT_URI = new URL("/api/spotify/callback", site.url).href;
export const STATE_COOKIE = "spotify_state";

const TIMEOUT = 5000;

/** Swap a code or the refresh token for an access token. */
export async function requestToken(params: Record<string, string>) {
  const { SPOTIFY_CLIENT_ID: id, SPOTIFY_CLIENT_SECRET: secret } = process.env;
  if (!id || !secret) return null;
  const res = await fetch("https://accounts.spotify.com/api/token", {
    method: "POST",
    headers: { Authorization: `Basic ${Buffer.from(`${id}:${secret}`).toString("base64")}` },
    body: new URLSearchParams(params),
    cache: "no-store",
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!res.ok) throw new Error(`Spotify token request failed: ${res.status}`);
  return (await res.json()) as { access_token: string; expires_in: number; refresh_token?: string };
}

let access: { token: string; until: number } | undefined;

async function accessToken() {
  const refresh = process.env.SPOTIFY_REFRESH_TOKEN;
  if (!refresh) return null;
  if (access && access.until > Date.now()) return access.token;
  const t = await requestToken({ grant_type: "refresh_token", refresh_token: refresh });
  if (!t) return null;
  access = { token: t.access_token, until: Date.now() + (t.expires_in - 60) * 1000 };
  return access.token;
}

type SpotifyTrack = { name?: string; artists?: { name: string }[]; external_urls?: { spotify?: string } };

const toTrack = (item: SpotifyTrack | null | undefined, playing: boolean): Track | null => {
  const url = item?.external_urls?.spotify;
  if (!item?.name || !url?.startsWith("https://open.spotify.com/")) return null;
  return { title: item.name, artist: (item.artists ?? []).map((a) => a.name).join(", "), url, playing };
};

/** The song playing now, or else the last one played. */
export async function currentTrack(): Promise<Track | null> {
  const token = await accessToken();
  if (!token) return null;
  const get = async (path: string) => {
    const res = await fetch(`https://api.spotify.com/v1/me/player/${path}`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT),
    });
    // 204 means nothing is playing
    if (res.status === 204) return null;
    if (!res.ok) throw new Error(`Spotify ${path} failed: ${res.status}`);
    return res.json();
  };
  const now = await get("currently-playing");
  const playing = now?.is_playing ? toTrack(now.item, true) : null;
  if (playing) return playing;
  const recent = await get("recently-played?limit=1");
  return toTrack(recent?.items?.[0]?.track, false);
}
