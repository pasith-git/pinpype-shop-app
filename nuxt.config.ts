// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  runtimeConfig: {
    app: {
      baseApiUri: process.env.BASE_API_URI,
      webSocketUri: process.env.WEB_SOCKET_URI,
    },
  },
  app: {
    baseURL: "/",
    head: {
      title: "Pinpype",

      meta: [
        {
          name: "description",
          content: "The Pinpype.",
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
      xs: 500,
      sm: 720,
      md: 900,
      lg: 1200,
      xl: 1440,
      "2xl": 1680,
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
