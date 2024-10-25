// https://nuxt.com/docs/api/configuration/nuxt-config
import type { NuxtPage } from "@nuxt/schema";

export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: "2024-04-03",
  future: {
    compatibilityVersion: 4,
  },
  devtools: { enabled: false },
  modules: ["@unocss/nuxt", "@primevue/nuxt-module", "@pinia/nuxt", "@vee-validate/nuxt"],
  primevue: {
    importTheme: { from: "@/themes.ts" },
  },
  postcss: {
    plugins: {},
  },
  css: [
    "virtual:uno.css",
    "vue-select/dist/vue-select.css",
    "~/assets/color.css",
    "~/assets/main.css",
  ],
  app: {
    rootAttrs: {
      id: "app",
    },
  },
});
