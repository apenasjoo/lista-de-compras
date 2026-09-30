import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  // Data e hora em que o site foi gerado (aparece na tela inicial)
  define: {
    __VERSAO__: JSON.stringify(
      new Date().toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo" })
    ),
  },
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      injectRegister: false, // o registro será feito à mão no main.jsx
      workbox: {
        cleanupOutdatedCaches: true, // apaga os caches de versões antigas
        clientsClaim: true,          // a versão nova assume o controle na hora
        skipWaiting: true,           // não espera fechar o app para trocar
      },
      manifest: {
        name: "Lista de Compras",
        short_name: "Compras",
        start_url: "/",
        display: "standalone",
        background_color: "#ffffff",
        theme_color: "#16a34a",
        icons: [
          { src: "icon-192.png", sizes: "192x192", type: "image/png" },
          { src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" },
        ],
      },
    }),
  ],
});