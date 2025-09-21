// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    baseURL: "/",
    head: {
      title: "Pinpype Shop",

      meta: [
        {
          name: "description",
          content: "The Pinpype Shop.",
        },
      ],
    },
    layoutTransition: { name: "layout", mode: "out-in" },
    rootAttrs: {
      id: "app",
    },
  },

  nitro: {
    publicAssets: [{ dir: "public" }],
    output: {
      dir: "v1.0",
    },
  },
  ssr: false,
  future: {
    compatibilityVersion: 4,
  },

  devServer: {
    port: 5173,
  },

  devtools: { enabled: true },

  plugins: [
    { src: "~/plugins/floating-vue.ts", mode: "client" },
    { src: "~/plugins/socket.ts", mode: "client" },
  ],

  modules: [
    "floating-vue/nuxt",
    "@nuxtjs/i18n",
    "@unocss/nuxt",
    "@primevue/nuxt-module",
    "@pinia/nuxt",
    "@vee-validate/nuxt",
    "@nuxtjs/i18n",
    "nuxt-viewport",
  ],

  viewport: {
    breakpoints: {
      xs: 480,
      sm: 640,
      md: 768,
      lg: 1024,
      xl: 1280,
      "2xl": 1536,
    },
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

  vite: {
    esbuild: {
      legalComments: "none",
    },
    build: {
      terserOptions: {
        format: {
          comments: false,
        },
      },
    },
  },

  compatibilityDate: "2025-01-14",
});
