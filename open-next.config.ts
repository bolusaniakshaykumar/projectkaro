import { defineCloudflareConfig } from "@opennextjs/cloudflare/config";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/**
 * Pre-rendered pages are served straight from Workers static assets (zero cost, no rendering per request).
 * Cache interception answers those requests before the Next.js server is even loaded, which keeps CPU time
 * low on the Workers free plan (the live site intermittently hit "Error 1102: exceeded resource limits").
 * The site uses no revalidation, which is what this cache requires.
 */
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
