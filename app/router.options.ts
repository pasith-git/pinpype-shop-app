import type { RouterConfig } from "@nuxt/schema";
import Home from "./pages/home.vue";
import DefaultLayout from "./layouts/default.layout.vue";
import Staff from "./pages/management/staff.vue";
import { RouterView } from "vue-router";
import Login from "./pages/auth/login.vue";
import Loading from "./components/Loading.vue";
import Loading from "./components/Loading.vue";

export default {
  routes: (_routes) => [
    {
      path: "/",
      components: {
        default: Home,
      },
    },
    {
      name: "auth",
      path: "/",
      component: RouterView,
      children: [
        {
          name: "auth.login",
          path: "/login",
          component: Login,
        },
      ],
    },
    {
      name: "default-layout",
      path: "/",
      components: {
        default: DefaultLayout,
        loading: Loading,
      },
      meta: {
        middleware: ["auth-middleware"],
      },
      children: [
        {
          path: "/management/staff",
          components: {
            default: Staff,
          },
        },
      ],
    },
  ],
} satisfies RouterConfig;
