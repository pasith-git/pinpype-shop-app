import type { RouterConfig } from "@nuxt/schema";
import Home from "./pages/home.vue";
import DefaultLayout from "./layouts/default.layout.vue";
import Staff from "./pages/management/staff.vue";
import { RouterView } from "vue-router";
import Login from "./pages/auth/login.vue";
import Protected from "./components/Protected.vue";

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
      name: "protected",
      path: "/pro",
      component: Protected,
      meta: {
        middleware: ["auth"],
      },
    },
  ],
} satisfies RouterConfig;
