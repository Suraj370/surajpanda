import type { Metadata } from "next";
import { SystemsTable } from "@/components/systems-table";
import { systems } from "@/data/systems";

export const metadata: Metadata = {
  title: "Systems & post-mortems",
  description: "Index of systems and engineering post-mortems: the failure each one solves, the stack, and the proof.",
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
