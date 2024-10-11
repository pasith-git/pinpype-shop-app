// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  ssr: false,
  /* compatibilityDate: "2024-04-03",
  future: {
    compatibilityVersion: 4,
  }, */
  devtools: { enabled: false },
  modules: ["@unocss/nuxt", "@primevue/nuxt-module", "@pinia/nuxt"],
  primevue: {
    importTheme: { from: "~/app/themes.ts" },
  },
  css: [
    "virtual:uno.css",
    "vue-select/dist/vue-select.css",
    "~/app/assets/color.css",
    "~/app/assets/main.css",
  ],
  app: {
    rootAttrs: {
      id: "app",
    },
  },
});
