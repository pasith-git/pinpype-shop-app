import type { RouterConfig } from "@nuxt/schema";
import { RouterView } from "vue-router";
import Protected from "./components/Protected.vue";
import Login from "./pages/auth/login.vue";
import Home from "./pages/home.vue";
import DefaultLayout from "./layouts/default.layout.vue";
import Staff from "./pages/management/staff.vue";
<<<<<<< HEAD
import { RouterView } from "vue-router";
import Login from "./pages/auth/login.vue";
import Protected from "./components/Protected.vue";
=======
>>>>>>> d1a32043cf5031c557e4521582cd168307d1b1b2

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
<<<<<<< HEAD
      path: "/pro",
=======
      path: "/",
>>>>>>> d1a32043cf5031c557e4521582cd168307d1b1b2
      component: Protected,
      meta: {
        middleware: ["auth"],
      },
<<<<<<< HEAD
=======
      children: [
        {
          name: "default-layout",
          path: "/",
          component: DefaultLayout,
          children: [
            {
              name: "management-staff",
              path: "/management/staff",
              component: Staff,
            },
          ],
        },
      ],
>>>>>>> d1a32043cf5031c557e4521582cd168307d1b1b2
    },
  ],
} satisfies RouterConfig;
