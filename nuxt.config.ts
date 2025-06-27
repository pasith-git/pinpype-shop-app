// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    head: {
      title: "BCEL Bill Payment",
      link: [
        {
          rel: "icon",
          type: "image/png",
          href: "/bcel.png",
        },
      ],
      meta: [
        {
          name: "description",
          content: "This website handles the management of our billing and payment processes.",
        },
      ],
    },
    layoutTransition: { name: "layout", mode: "out-in" },
    rootAttrs: {
      id: "app",
    },
  },

  nitro: {
    output: {
      dir: "v1.0",
    },
  },
  ssr: false,
  future: {
    compatibilityVersion: 4,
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
  ],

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
