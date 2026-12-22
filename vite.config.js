import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

const BUILT = new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC";

export default defineConfig({
  base: "./",
  define: { "process.env.IS_PREACT": JSON.stringify("false"), __APP_BUILT__: JSON.stringify(BUILT) },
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
