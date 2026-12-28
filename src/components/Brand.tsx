"use client";

import Link from "next/link";
import { site } from "@/lib/site";
import { Magnetic } from "@/components/Magnetic";
import { Roll } from "@/components/Roll";

/** The name in the header. The home page has no header: it sets the name itself, as its <h1>. */
export function Brand() {
  return (
    <div className="font-display text-2xl leading-none tracking-tight">
      <Magnetic strength={0.2}>
        <Link href="/" className="group inline-block py-1">
          <Roll text={site.name} />
        </Link>
      </Magnetic>
    </div>
  );
}
