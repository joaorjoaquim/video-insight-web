import type { NextConfig } from "next";

const nextConfig: NextConfig = {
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
