import type { Metadata } from "next";
import { SystemsTable } from "@/components/systems-table";
import { systems } from "@/data/systems";

const title = "Systems & post-mortems";
const description = "Index of systems and engineering post-mortems: the failure each one solves, the stack, and the proof.";

// Page-level openGraph replaces the layout's; the image is inherited from the root opengraph-image.
export const metadata: Metadata = {
  title,
  description,
  openGraph: { title: `${title} · Suraj Panda`, description, url: "/systems", siteName: "Suraj Panda", type: "website" },
  twitter: { card: "summary_large_image", title: `${title} · Suraj Panda`, description },
};

export default function SystemsIndex() {
  return (
    <>
      <header className="border-b border-line px-4 py-10 sm:px-6">
        <p className="meta">/systems</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Systems & post-mortems</h1>
        <p className="mt-3 max-w-[62ch] text-dim">
          Each entry starts from the failure it prevents. Post-mortems cover scope, the concrete failure, the architecture boundary, what broke, how it’s verified, and what I’d change.
        </p>
      </header>
      <SystemsTable systems={systems} />
    </>
  );
}
