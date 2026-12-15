import { ImageResponse } from "next/og";
import { getSystem, postMortems } from "@/data/systems";
import { og, OgChips, OgFrame, ogFonts, OgHost, ogSize } from "@/lib/og";

export const alt = "Post-mortem by Suraj Panda";
export const size = ogSize;
export const contentType = "image/png";

export function generateStaticParams() {
  return postMortems.map((s) => ({ slug: s.slug }));
}

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const system = getSystem(slug);
  const name = system?.name ?? "Post-mortem";
  return new ImageResponse(
    (
      <OgFrame>
        <OgHost path={`/systems/${slug}`} />
        <div style={{ display: "flex", flexDirection: "column", marginTop: -30, maxWidth: 1040 }}>
          <div style={{ display: "flex", fontSize: 22, color: og.dim, letterSpacing: 1, fontFamily: "Geist Mono" }}>
            POST-MORTEM {system ? `· ${system.id}` : ""} {system?.readTime ? `· ${system.readTime.toUpperCase()} READ` : ""}
          </div>
          <div
            style={{
              display: "flex",
              fontFamily: "Instrument Serif",
              fontSize: name.length > 16 ? 96 : 124,
              lineHeight: 1,
              letterSpacing: -2,
              marginTop: 14,
            }}
          >
            {name}
          </div>
          {system && (
            <div style={{ display: "flex", flexDirection: "column", marginTop: 26 }}>
              <div style={{ display: "flex", fontSize: 20, color: og.pass, letterSpacing: 2, fontFamily: "Geist Mono" }}>THE FAILURE</div>
              <div style={{ display: "flex", fontSize: 34, fontWeight: 500, lineHeight: 1.25, marginTop: 8, color: og.ink }}>
                {system.failure}
              </div>
            </div>
          )}
        </div>
        <OgChips items={system?.stack.slice(0, 4) ?? []} />
      </OgFrame>
    ),
    { ...size, fonts: await ogFonts() },
  );
}
