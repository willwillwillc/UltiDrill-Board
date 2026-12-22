import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  base: "./",
  define: { "process.env.IS_PREACT": JSON.stringify("false") },
  plugins: [
    react(),
    VitePWA({
      registerType: "prompt",
      injectRegister: false,
      includeAssets: ["icon.svg", "manifest.webmanifest"],
      manifest: false, // our own public/manifest.webmanifest, with no theme colour so Android uses its defaults
      workbox: {
        maximumFileSizeToCacheInBytes: 10 * 1024 * 1024,
        globPatterns: ["**/*.{js,css,html,png,svg,woff2,ttf}"],
      },
    }),
  ],
});
