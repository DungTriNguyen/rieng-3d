import { describe, expect, it } from "vitest";
import { docBienBuild } from "../../scripts/bien-build";

const cloudflare = (nhanh: string) => ({ WORKERS_CI: "1", WORKERS_CI_BRANCH: nhanh });

describe("biến lúc build", () => {
  it("ngoài Cloudflare thiếu SITE_URL thì dừng", () => {
    expect(() => docBienBuild({})).toThrow("Thiếu SITE_URL");
  });

  it("main trên Cloudflare chưa điền biến nào thì build được và chặn Google", () => {
    const tam = { SITE_URL: "http://localhost:3000", DEPLOY_ENV: "preview" };
    expect(docBienBuild(cloudflare("main"))).toEqual(tam);
    expect(docBienBuild({ WORKERS_CI: "1" })).toEqual(tam);
    expect(docBienBuild({ ...cloudflare("main"), SITE_URL: "", DEPLOY_ENV: "" })).toEqual(tam);
  });

  it("main trên Cloudflare mới điền một biến thì dừng, để không mở web thật thiếu cấu hình", () => {
    expect(() => docBienBuild({ ...cloudflare("main"), SITE_URL: "https://vi-du.vn" })).toThrow("DEPLOY_ENV");
    expect(() => docBienBuild({ ...cloudflare("main"), DEPLOY_ENV: "production" })).toThrow("Thiếu SITE_URL");
  });

  it("nhánh thử trên Cloudflare thiếu biến thì build được và chặn Google", () => {
    expect(docBienBuild(cloudflare("feat/thu"))).toEqual({
      SITE_URL: "http://localhost:3000",
      DEPLOY_ENV: "preview",
    });
  });

  it("nhánh thử có biến thì dùng biến đó, ghi sai vẫn dừng", () => {
    expect(docBienBuild({ ...cloudflare("feat/thu"), SITE_URL: "https://vi-du.vn/" }).SITE_URL).toBe(
      "https://vi-du.vn",
    );
    expect(() => docBienBuild({ ...cloudflare("feat/thu"), SITE_URL: "vi-du.vn" })).toThrow("SITE_URL");
    expect(() => docBienBuild({ ...cloudflare("feat/thu"), DEPLOY_ENV: "prod" })).toThrow("DEPLOY_ENV");
  });

  it("bản cho lên Google phải là https", () => {
    expect(() => docBienBuild({ SITE_URL: "http://vi-du.vn", DEPLOY_ENV: "production" })).toThrow("https://");
    expect(docBienBuild({ SITE_URL: "https://vi-du.vn", DEPLOY_ENV: "production" })).toEqual({
      SITE_URL: "https://vi-du.vn",
      DEPLOY_ENV: "production",
    });
  });
});
