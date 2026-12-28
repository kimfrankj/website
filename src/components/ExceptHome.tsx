"use client";

import { usePathname } from "next/navigation";

/** Leaves its children out on the home page, which is one full screen with its own name and menu. */
export function ExceptHome({ children }: { children: React.ReactNode }) {
  return usePathname() === "/" ? null : children;
}
