// https://nuxt.com/docs/api/configuration/nuxt-config

export default defineNuxtConfig({
  ssr: false,
  compatibilityDate: "2024-04-03",
  future: {
    compatibilityVersion: 4,
  },
  devtools: { enabled: false },
  modules: [
    "@nuxtjs/i18n",
    "@unocss/nuxt",
    "@primevue/nuxt-module",
    "@pinia/nuxt",
    "@vee-validate/nuxt",
    "@nuxtjs/i18n",
  ],
  io: {
    sockets: [
      {
        name: "main",
        url: "http://localhost:8085",
      },
    ],
  },
  i18n: {
    vueI18n: "./i18n.config.ts",
    detectBrowserLanguage: {
      useCookie: true,
      cookieKey: "i18n_redirected",
      cookieCrossOrigin: true,
      redirectOn: "root",
      alwaysRedirect: false,
    },
  },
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
