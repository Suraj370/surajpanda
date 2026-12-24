import { astrbotPersona } from "./astrbot-persona";
import { inspectAiBounds } from "./inspect-ai-bounds";
import { leakproof } from "./leakproof";
import { mooncakeAbort } from "./mooncake-abort";
import { muxledger } from "./muxledger";
import { podweave } from "./podweave";
import type { PostMortem } from "./types";

export const postMortemContent: Record<string, PostMortem> = {
  leakproof,
  muxledger,
  "inspect-ai-bounds": inspectAiBounds,
  podweave,
  "mooncake-abort": mooncakeAbort,
  "astrbot-persona": astrbotPersona,
};

export { sectionTitles, type SectionId } from "./types";
