import { defineConfig } from "vite";

export default defineConfig({
  server: {
    host: "127.0.0.1",
    port: 4173,
  },
  preview: {
    host: "127.0.0.1",
    port: 4173,
  },
  build: {
    rollupOptions: {
      input: ["index.html", "website-audit/index.html", "google-business-profile/index.html", "small-business-web-design/index.html"],
    },
    assetsInlineLimit: 0,
  },
});
