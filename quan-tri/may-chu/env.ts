import type { D1Database, R2Bucket } from "@cloudflare/workers-types";

export type Env = {
  DB: D1Database;
  KHO: R2Bucket;
  /** Web khách. */
  WEB: { fetch(link: string): Promise<Response> };
  /** Các email được vào, cách nhau bằng dấu phẩy. Thiếu thì không ai vào được. */
  EMAIL_QUAN_TRI?: string;
  /** Link bí mật của Cloudflare Builds, gọi vào là build lại web khách. */
  DEPLOY_HOOK?: string;
};
