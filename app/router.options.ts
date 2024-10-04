import type { RouterConfig } from "@nuxt/schema";
import { RouterView } from "vue-router";
import Protected from "./components/Protected.vue";
import Login from "./pages/auth/login.vue";
import Home from "./pages/home.vue";
import DefaultLayout from "./layouts/default.layout.vue";
import Staff from "./pages/management/staff.vue";
import Role from "./pages/management/role.vue";
import Group from "./pages/management/group.vue";
import Permission from "./pages/management/permission.vue";
import Country from "./pages/management/country.vue";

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
      path: "/",
      component: Protected,
      meta: {
        middleware: ["auth"],
      },
      children: [
        {
          name: "default-layout",
          path: "/",
          component: DefaultLayout,
          children: [
            {
              name: "management-staff",
              path: "/management/staffs",
              component: Staff,
            },
            {
              name: "management-role",
              path: "/management/roles",
              component: Role,
            },
            {
              name: "management-group",
              path: "/management/groups",
              component: Group,
            },
            {
              name: "management-permissions",
              path: "/management/permissions",
              component: Permission,
            },
            {
              name: "management-countries",
              path: "/management/countries",
              component: Country,
            },
          ],
        },
      ],
    },
  ],
} satisfies RouterConfig;
