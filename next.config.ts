import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
