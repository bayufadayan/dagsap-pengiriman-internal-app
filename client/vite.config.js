import { defineConfig, loadEnv } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import { VitePWA } from "vite-plugin-pwa";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, "");

  const iconFolder = env.VITE_APP_ENV === "staging" ? "staging" : "production";
  const appName =
    env.VITE_APP_ENV === "staging"
      ? "Sistem Pengiriman Internal Dagsap - Staging"
      : "Sistem Pengiriman Internal Dagsap";
  const appShortName = env.VITE_APP_ENV === "staging" ? "SPID Dev" : "SPID";

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),
      VitePWA({
        registerType: "autoUpdate",
        manifest: {
          name: appName,
          short_name: appShortName,
          description:
            "Sistem Pengiriman Internal untuk PT. Dagsap Endura Eatore",
          start_url: "/",
          display: "standalone",
          background_color: "#F8F9FA",
          theme_color: "#F7F9FB",
          icons: [
            {
              src: `/icons/${iconFolder}/icon-192.png`,
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: `/icons/${iconFolder}/icon-512.png`,
              sizes: "512x512",
              type: "image/png",
            },
            {
              src: `/icons/${iconFolder}/icon-maskable-192.png`,
              sizes: "192x192",
              type: "image/png",
              purpose: "maskable",
            },
            {
              src: `/icons/${iconFolder}/icon-maskable-512.png`,
              sizes: "512x512",
              type: "image/png",
              purpose: "maskable",
            },
          ],
        },

        workbox: {
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5 MiB
          globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],
          runtimeCaching: [
            {
              urlPattern: ({ url }) => {
                const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || "";
                return apiBaseUrl && url.href.startsWith(apiBaseUrl);
              },
              handler: "NetworkFirst",
              options: {
                cacheName: "spid-api-cache",
                networkTimeoutSeconds: 5,
                cacheableResponse: {
                  statuses: [0, 200],
                },
              },
            },
          ],
        },

        devOptions: {
          enabled: false,
        },
      }),
    ],
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
        "@components": path.resolve(__dirname, "./src/components"),
        "@utils": path.resolve(__dirname, "./src/utils"),
      },
    },
    server: {
      allowedHosts: [
        "vicontiel-uncomprehensive-zora.ngrok-free.dev",
        "spid-dagsap.vercel.app",
        "spid-staging.vercel.app",
        "bl65c4t2-3000.asse.devtunnels.ms",
        "localhost",
        "spid-dagsap.com",
        "staging.spid-dagsap.com",
        "api.spid-dagsap.com",
        "api-staging.spid-dagsap.com",
        "sdee.deeportalz.web.id",
      ],
      host: true,
    },
  };
});
