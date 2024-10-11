// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  components: true,
  ssr: false,
  compatibilityDate: "2024-04-03",
  future: {
    compatibilityVersion: 4,
  },
  devtools: { enabled: false },
  modules: ["@unocss/nuxt", "@primevue/nuxt-module", "@pinia/nuxt"],
  primevue: {
    importTheme: { from: "@/themes.ts" },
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
