import type { NextConfig } from "next";
import { plantSlugRedirects } from "./lib/slug-redirects";

const nextConfig: NextConfig = {
  // The videos section was removed; old links and search results go to the home page.
  async redirects() {
    return [
      { source: "/videos", destination: "/", statusCode: 301 },
      { source: "/videos/:path*", destination: "/", statusCode: 301 },
      // Renamed product slugs.
      ...Object.entries(plantSlugRedirects).map(([from, to]) => ({ source: "/plants/" + from, destination: "/plants/" + to, statusCode: 301 as const })),
    ];
  },
};

export default nextConfig;
