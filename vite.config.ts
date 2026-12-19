import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
    base: "./",
    plugins: [
        react(),
        VitePWA({
            registerType: "autoUpdate",
            injectRegister: null,
            includeAssets: ["icons/icon-192.png", "icons/icon-512.png"],
            manifest: {
                name: "C# and .NET Tutorial",
                short_name: "C# Tutorial",
                description: "Senior engineering interview preparation",
                start_url: "./",
                scope: "./",
                display: "standalone",
                background_color: "#f7f9fc",
                theme_color: "#17365d",
                icons: [
                    { src: "icons/icon-192.png", sizes: "192x192", type: "image/png" },
                    { src: "icons/icon-512.png", sizes: "512x512", type: "image/png" },
                ],
            },
            workbox: {
                globPatterns: ["**/*.{js,css,html,json,png,svg,webmanifest}"],
                navigateFallback: "index.html",
                maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
            },
        }),
    ],
});
