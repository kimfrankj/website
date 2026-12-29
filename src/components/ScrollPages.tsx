"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { nav } from "@/lib/site";

const order: string[] = nav.map((n) => n.href);
/** How far a wheel, trackpad or finger has to travel past the end of a page to turn it, in pixels. */
const PULL = 60;
/** A pause this long in wheel events, in milliseconds, ends the gesture. Trackpads keep coasting after the fingers lift. */
const REST = 180;
/** Set while a gesture is opening a page, so that page knows it arrived mid-gesture. */
let turning = false;

/**
 * Scrolling on past the bottom of a main page opens the next one in the menu, and past the top the one before.
 * One gesture turns at most one page, and only if it began at that end: reading to the bottom never turns the page by itself.
 */
export function ScrollPages() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // The password page stands in for the locked page it leads to; there is nothing further on to see from there
    const locked = pathname === "/unlock";
    const here = order.indexOf(locked ? "/projects" : pathname);
    if (here < 0) return;
    const stop = new AbortController();
    const options = { passive: true, signal: stop.signal };
    const atEnd = (down: boolean) =>
      down ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2 : window.scrollY <= 1;
    // Where the page stood when it last came to rest. The browser may scroll before a wheel event arrives here, so by then it's too late to look
    let rest = { top: atEnd(false), bottom: atEnd(true) };
    let timer = 0;
    const settle = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => { rest = { top: atEnd(false), bottom: atEnd(true) }; }, REST);
    };
    window.addEventListener("resize", settle, options);
    let turned = false;
    const turn = (down: boolean) => {
      const to = locked && down ? undefined : order[here + (down ? 1 : -1)];
      if (!to || turned) return;
      turned = turning = true;
      router.push(to);
    };

    // The page is replaced mid-gesture. What's left of the gesture that opened this one is waited out, held at the top
    let coasting = turning;
    turning = false;
    let last = performance.now();
    let pulled = 0;
    let from = { top: false, bottom: false };
    window.addEventListener("wheel", (e) => {
      const fresh = e.timeStamp - last > REST;
      last = e.timeStamp;
      settle();
      if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (fresh) {
        coasting = false;
        pulled = 0;
        from = { top: rest.top && atEnd(false), bottom: rest.bottom && atEnd(true) };
      }
      const down = e.deltaY > 0;
      if (!(down ? from.bottom : from.top)) return;
      pulled += e.deltaMode ? e.deltaY * 20 : e.deltaY;
      if (Math.abs(pulled) >= PULL) turn(pulled > 0);
    }, options);

    window.addEventListener("scroll", () => {
      settle();
      if (coasting && performance.now() - last < REST) window.scrollTo({ top: 0, behavior: "instant" });
    }, options);

    let start: { x: number; y: number; top: boolean; bottom: boolean } | null = null;
    window.addEventListener("touchstart", (e) => {
      const { clientX: x, clientY: y } = e.touches[0];
      start = e.touches.length > 1 ? null : { x, y, top: atEnd(false), bottom: atEnd(true) };
    }, options);
    window.addEventListener("touchend", (e) => {
      if (!start) return;
      const { x, y, top, bottom } = start;
      start = null;
      const up = y - e.changedTouches[0].clientY;
      if (Math.abs(up) < PULL || Math.abs(up) < Math.abs(e.changedTouches[0].clientX - x) * 1.5) return;
      if (up > 0 ? bottom : top) turn(up > 0);
    }, options);
    window.addEventListener("touchcancel", () => { start = null; }, options);
    return () => { stop.abort(); clearTimeout(timer); };
  }, [pathname, router]);

  return null;
}
