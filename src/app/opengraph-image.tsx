import { ImageResponse } from "next/og";
import { og, OgChips, OgFrame, ogFonts, OgHost, ogSize } from "@/lib/og";

export const alt = "Suraj Panda — Backend, distributed systems & AI safety";
export const size = ogSize;
export const contentType = "image/png";

// Matches the home page: serif name and the hero's dot sea, with a purple / navy / green glow.
export default async function Image() {
  return new ImageResponse(
    (
      <OgFrame>
        <OgHost />
        <div style={{ display: "flex", flexDirection: "column", marginTop: -90 }}>
          <div style={{ display: "flex", fontFamily: "Instrument Serif", fontSize: 140, lineHeight: 1, letterSpacing: -3 }}>
            Suraj Panda<span style={{ color: og.faint }}>.</span>
          </div>
          <div style={{ display: "flex", alignItems: "baseline", fontSize: 40, fontWeight: 500, marginTop: 22, color: og.ink }}>
            I build systems that fail&nbsp;
            <span style={{ fontFamily: "Instrument Serif", fontSize: 52, fontWeight: 400, lineHeight: 1 }}>loudly</span>
            &nbsp;instead of silently.
          </div>
        </div>
        <OgChips items={["Backend", "Distributed systems", "AI safety"]} />
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
