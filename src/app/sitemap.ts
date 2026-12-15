import type { MetadataRoute } from "next";
import { isLegalReady, LEGAL_DATE } from "../content/legal/controller";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: "https://summaryvideos.com",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    ...(isLegalReady ? ["privacy", "terms"] : []).map((page) => ({
      url: `https://summaryvideos.com/${page}`,
      lastModified: LEGAL_DATE,
    })),
  ];
}
