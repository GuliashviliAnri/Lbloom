import type { NextConfig } from "next";
import { plantSlugRedirects } from "./lib/slug-redirects";

const nextConfig: NextConfig = {
  turbopack: {
    root: __dirname,
  },

  // The videos section was removed; old links and search results go to the home page.
  // /garden-stories?page=2 is served by the statically generated /garden-stories/page/2.
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/garden-stories", has: [{ type: "query", key: "page", value: "(?<page>[2-9]|[1-9]\\d{1,2})" }], destination: "/garden-stories/page/:page" },
      ],
    };
  },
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
