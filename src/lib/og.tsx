import { ImageResponse } from "next/og";

export const ogSize = { width: 1200, height: 630 };

/** One shared card design: the island's sky, dark blue type, a yellow bar. */
export function ogImage({ title, kicker }: { title: string; kicker: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#a9e4fb",
          color: "#14233a",
          padding: 72,
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 4, textTransform: "uppercase", color: "#14233a", display: "flex" }}>
          {kicker}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 120, height: 8, background: "#ffc928", marginBottom: 40 }} />
          <div style={{ fontSize: title.length > 40 ? 84 : 112, lineHeight: 1, letterSpacing: -3, display: "flex" }}>
            {title}
          </div>
        </div>
      </div>
    ),
    ogSize,
  );
}
