import type { NextConfig } from "next";

// Files of `public/` whose names carry no hash: a day in the browser, so that a new picture is seen the day after.
// One entry per file: a pattern would also cache the 404 of a path that does not exist.
const KEPT_A_DAY = [
  "/logo-mark.svg",
  "/landing/pdf-first.pt-br.webp",
  "/landing/pdf-first.en.webp",
  "/landing/pdf-map.pt-br.webp",
  "/landing/pdf-map.en.webp",
];

const nextConfig: NextConfig = {
  headers: async () =>
    KEPT_A_DAY.map((source) => ({
      source,
      headers: [{ key: "Cache-Control", value: "public, max-age=86400" }],
    })),
  // One address only: the API accepts requests from this one, so nobody could sign in from the other.
  redirects: async () => [
    {
      source: "/:path*",
      has: [{ type: "host", value: "www.summaryvideos.com" }],
      destination: "https://summaryvideos.com/:path*",
      permanent: true,
    },
  ],
  // The card of a shared summary is drawn on the server, which does not receive these files by itself.
  outputFileTracingIncludes: {
    "/v/*/card.png": [
      "./assets/og/InstrumentSerif-Regular.ttf",
      "./assets/og/IBMPlexMono-Medium.ttf",
      "./public/summary_videos_logo.png",
    ],
  },
};

export default nextConfig;
