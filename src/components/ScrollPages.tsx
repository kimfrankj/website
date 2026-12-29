"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { nav } from "@/lib/site";

const order: string[] = nav.map((n) => n.href);
/** How far a wheel, trackpad or finger has to travel past the end of a page to turn it, in pixels. */
const PULL = 60;
/** A pause this long in wheel events, in milliseconds, ends the gesture. */
const REST = 180;
/** Wheel speed is averaged over this many milliseconds: browsers bundle events unevenly. */
const WINDOW = 80;
/** The way a gesture is going (1 down, -1 up) while it opens a page, so that page knows it arrived mid-gesture. */
let turning = 0;

/**
 * Scrolling on past the bottom of a main page opens the next one in the menu, and past the top the one before.
 * The scroll that reaches the end of a page stops there; the next one turns it, and one gesture turns at most one page.
 */
export function ScrollPages() {
  const pathname = usePathname();
  const router = useRouter();
  // The password page stands in for the locked page it leads to
  const next = useSearchParams().get("next");
  const page = pathname !== "/unlock" ? pathname : next?.startsWith("/writing") ? "/writing" : "/projects";

  useEffect(() => {
    const here = order.indexOf(page);
    if (here < 0) return;
    const stop = new AbortController();
    const options = { passive: true, signal: stop.signal };
    const atEnd = (down: boolean) =>
      down ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4 : window.scrollY <= 1;

    let turned = false;
    let retry = 0;
    const turn = (down: boolean) => {
      const to = order[here + (down ? 1 : -1)];
      if (!to || turned) return;
      turned = true;
      turning = down ? 1 : -1;
      retry = window.setTimeout(() => { turned = false; turning = 0; }, 4000);
      router.push(to);
    };

    // When the page last came to each end, or Infinity while it is away from it
    const now = performance.now();
    const since = { top: atEnd(false) ? now : Infinity, bottom: atEnd(true) ? now : Infinity };
    const look = () => {
      for (const end of ["top", "bottom"] as const)
        since[end] = atEnd(end === "bottom") ? Math.min(since[end], performance.now()) : Infinity;
    };
    window.addEventListener("resize", look, options);

    // This page may have been opened mid-gesture. What's left of that gesture is held at the top: until it has coasted out, or for a moment if it keeps going
    let coastUntil = turning ? now + 900 : 0;
    let way = turning;
    turning = 0;
    window.addEventListener("scroll", () => {
      if (performance.now() < coastUntil) window.scrollTo({ top: 0, behavior: "instant" });
      look();
    }, options);

    // A trackpad coasts for a second or more after the fingers lift, slowing all the way. A new gesture shows as a pause,
    // a change of direction, or a coast that speeds up again; a wheel spun steadily shows as one that never slows.
    let last = now;
    let recent: [at: number, by: number][] = [];
    let peak = 0, low = Infinity, rising = 0, pulled = 0, armed = false;
    let entry: { at: number; speed: number } | null = null;
    const begin = (down: boolean, at: number) => {
      recent = recent.slice(-1);
      peak = pulled = rising = 0;
      low = Infinity;
      entry = null;
      // The browser may already have scrolled for this very event, so the page has to have been at its end for a while
      armed = at - since[down ? "bottom" : "top"] > 120;
      coastUntil = 0;
    };
    window.addEventListener("wheel", (e) => {
      if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      // While the island is zoomed in, scrolling zooms it (see scene.js)
      if ("wheel" in document.documentElement.dataset) {
        last = e.timeStamp;
        recent = [];
        armed = false;
        return;
      }
      const at = e.timeStamp;
      const by = Math.abs(e.deltaMode ? e.deltaY * 20 : e.deltaY);
      const down = e.deltaY > 0;
      const paused = at - last > REST;
      recent = recent.filter(([t]) => at - t < WINDOW);
      recent.push([at, by]);
      last = at;
      if (paused || way !== Math.sign(e.deltaY)) begin(down, at);
      way = Math.sign(e.deltaY);

      const speed = recent.reduce((sum, [, d]) => sum + d, 0) / WINDOW;
      peak = Math.max(peak, speed);
      if (speed < peak * 0.6) low = Math.min(low, speed);
      if (speed > low * 1.5 + 0.1) {
        rising ||= at;
        if (at - rising > WINDOW) begin(down, at);
      } else rising = 0;

      // Still slowing down from the gesture that opened this page
      if (at < coastUntil && speed < peak * 0.5) coastUntil = Math.max(coastUntil, at + REST);

      const end = since[down ? "bottom" : "top"];
      if (end === Infinity) entry = null;
      else if (!armed && at - end > 120) {
        entry ??= { at, speed };
        if (at - entry.at > 500) {
          if (speed > entry.speed * 0.8) armed = true;
          else entry = { at, speed };
        }
      }
      if (!armed || at < coastUntil) return;
      pulled += by;
      if (pulled >= PULL) turn(down);
    }, options);

    let start: { x: number; y: number; top: boolean; bottom: boolean } | null = null;
    window.addEventListener("touchstart", (e) => {
      const { clientX: x, clientY: y } = e.touches[0];
      start = e.touches.length > 1 || "zoomed" in document.documentElement.dataset ? null : { x, y, top: atEnd(false), bottom: atEnd(true) };
    }, options);
    window.addEventListener("touchend", (e) => {
      if ("zoomed" in document.documentElement.dataset) start = null;
      if (!start) return;
      const { x, y, top, bottom } = start;
      start = null;
      const up = y - e.changedTouches[0].clientY;
      if (Math.abs(up) < PULL || Math.abs(up) < Math.abs(e.changedTouches[0].clientX - x) * 1.5) return;
      if (up > 0 ? bottom : top) turn(up > 0);
    }, options);
    window.addEventListener("touchcancel", () => { start = null; }, options);
    return () => { stop.abort(); clearTimeout(retry); };
  }, [page, router]);

  return null;
}
