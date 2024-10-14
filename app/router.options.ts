import type { RouterConfig } from "nuxt/schema";
import Protected from "./components/Protected.vue";
import ProtectedReverse from "./components/ProtectedReverse.vue";
import DefaultLayout from "./layouts/default.layout.vue";
import Login from "./pages/auth/Signin.vue";
import Signup from "./pages/auth/Signup.vue";
import Home from "./pages/home.vue";
import Country from "./pages/management/country.vue";
import Group from "./pages/management/group.vue";
import ManagementHome from "./pages/management/managementHome.vue";
import Permission from "./pages/management/permission.vue";
import Role from "./pages/management/role.vue";
import Staff from "./pages/management/staff.vue";
import Currency from "./pages/management/currency.vue";
import LoanDepartment from "./pages/management/loanDepartment.vue";
import LoanProgressType from "./pages/management/loanProgressType.vue";
import LoanType from "./pages/management/loanType.vue";
import Menu from "./pages/management/menu.vue";

export default {
  routes: (_routes) => [
    {
      path: "/",
      components: {
        default: Home,
      },
    },
    {
      name: "protected-reverse",
      path: "/",
      component: ProtectedReverse,
      meta: {
        middleware: ["auth-reserve"],
      },
      children: [
        {
          name: "auth.sign-in",
          path: "/sign-in",
          component: Login,
        },
        {
          name: "auth.sign-up",
          path: "/sign-up",
          component: Signup,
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
              name: "management-home",
              path: "/management/home",
              component: ManagementHome,
            },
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
              name: "management-menus",
              path: "/management/menus",
              component: Menu,
            },
            {
              name: "management-countries",
              path: "/management/countries",
              component: Country,
            },
            {
              name: "management-currencies",
              path: "/management/currencies",
              component: Currency,
            },
            {
              name: "management-loan-departments",
              path: "/management/loan-departments",
              component: LoanDepartment,
            },
            {
              name: "management-loan-progress-types",
              path: "/management/loan-progress-types",
              component: LoanProgressType,
            },
            {
              name: "management-loan-types",
              path: "/management/loan-types",
              component: LoanType,
            },
          ],
        },
      ],
    },
  ],
} satisfies RouterConfig;
