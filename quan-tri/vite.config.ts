import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";

const tu = (p: string) => fileURLToPath(new URL(p, import.meta.url));

/** Ra hai tệp .txt để Wrangler gói thẳng vào Worker dưới dạng chữ, xem may-chu/trang.ts. */
export default defineConfig({
  plugins: [tailwindcss()],
  resolve: { alias: { "@": tu("../src"), "@brand": tu("../brand") } },
  build: {
    outDir: tu("./dist"),
    emptyOutDir: true,
    cssCodeSplit: false,
    rolldownOptions: {
      input: tu("./man-hinh/main.tsx"),
      output: { entryFileNames: "app.js.txt", assetFileNames: "app[extname].txt" },
    },
  },
});
