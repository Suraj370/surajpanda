import type { MetadataRoute } from "next";
import { postMortems } from "@/data/systems";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: site.url, lastModified: now, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/systems`, lastModified: now, changeFrequency: "monthly", priority: 0.8 },
    ...postMortems.map((s) => ({ url: `${site.url}/systems/${s.slug}`, lastModified: now, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
