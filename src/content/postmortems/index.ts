import { inspectAiBounds } from "./inspect-ai-bounds";
import { leakproof } from "./leakproof";
import { muxledger } from "./muxledger";
import { podweave } from "./podweave";
import type { PostMortem } from "./types";

export const postMortemContent: Record<string, PostMortem> = {
  leakproof,
  muxledger,
  "inspect-ai-bounds": inspectAiBounds,
  podweave,
};

export { sectionTitles, type SectionId } from "./types";
