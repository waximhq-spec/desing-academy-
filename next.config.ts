import type { NextConfig } from "next";
import createMDX from "@next/mdx";

/*
 * PREVIEW_EXPORT=1 builds a static copy of the app for the private review
 * preview (scripts/build-preview.mjs). Normal builds are unaffected.
 */
const previewExport = process.env.PREVIEW_EXPORT === "1";

const nextConfig: NextConfig = {
  // Static export cannot use Cache Components; M1 uses no caching features, so the
  // preview turns them off. The real app (npm run build / dev) keeps them on.
  ...(previewExport
    ? { output: "export" as const, images: { unoptimized: true } }
    : { cacheComponents: true, partialPrefetching: true }),
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

// Lessons are .mdx files imported through content/registry.ts (not routed as pages),
// so no pageExtensions change is needed. No remark/rehype plugins (decision D2).
const withMDX = createMDX({});

export default withMDX(nextConfig);
