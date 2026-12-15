import type { ReactNode } from "react";
import type { ExternalLink } from "@/data/systems";

export const sectionTitles = {
  spec: "Spec & Scope",
  failure: "The Concrete Failure",
  architecture: "Architecture & Boundary",
  broke: "What Actually Broke",
  verification: "Benchmarks & Verification",
  tradeoffs: "Trade-offs & v2",
} as const;

export type SectionId = keyof typeof sectionTitles;

export type PostMortem = {
  /** Headline metric for the metadata bar; omitted when there is no verified number yet. */
  metric?: ReactNode;
  links: ExternalLink[];
  sections: Record<SectionId, ReactNode>;
};
