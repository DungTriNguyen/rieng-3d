import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

/** Mọi trang dựng sẵn, đọc thẳng từ tệp tĩnh. Giai đoạn 4 (trang quản trị) mới đổi sang R2. */
const config = defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
config.buildCommand = "npm run build:next";

export default config;
