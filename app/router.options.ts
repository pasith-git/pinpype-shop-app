import type { RouterConfig } from "nuxt/schema";
import Admin from "./components/layouts/Admin.vue";
import PageLoad from "./components/loaders/PageLoad.vue";
import Login from "./pages/auth/signin.vue";
import Signup from "./pages/auth/signup.vue";
import Home from "./pages/home.vue";
import Currency from "./pages/management/currency.vue";
import Group from "./pages/management/group.vue";
import Loan from "./pages/management/loan.vue";
import LoanApproval from "./pages/management/loanApproval.vue";
import LoanDepartment from "./pages/management/loanDepartment.vue";
import LoanProgressType from "./pages/management/loanProgressType.vue";
import LoanType from "./pages/management/loanType.vue";
import ManagementHome from "./pages/management/managementHome.vue";
import Menu from "./pages/management/menu.vue";
import Permission from "./pages/management/permission.vue";
import Role from "./pages/management/role.vue";
import User from "./pages/management/user.vue";
import MyProfile from "./pages/myProfile.vue";
import MyApprovalList from "./pages/my-tasks/myApprovalList.vue";
import Report from "./pages/report/report.vue";
import UnAuth from "./components/layouts/UnAuth.vue";

export default {
  routes: (_routes) => [
    {
      path: "/",
      component: Home,
    },
    {
      name: "unauthenticated-layout",
      path: "/",
      meta: {
        middleware: "unauth",
      },
      component: UnAuth,
      children: [
        {
          name: "sign-in",
          path: "sign-in",
          components: {
            default: Login,
            pageLoad: PageLoad,
          },
        },
        {
          name: "sign-up",
          path: "sign-up",
          components: {
            default: Signup,
            pageLoad: PageLoad,
          },
        },
      ],
    },

    {
      name: "default-layout",
      path: "/",
      meta: {
        middleware: "auth",
      },
      component: Admin,
      children: [
        {
          name: "management-home",
          path: "management/home",
          components: {
            default: ManagementHome,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-users",
          path: "management/users",
          components: {
            default: User,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-role",
          path: "management/roles",
          components: {
            default: Role,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-group",
          path: "management/groups",
          components: {
            default: Group,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-permissions",
          path: "management/permissions",
          components: {
            default: Permission,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-menus",
          path: "management/menus",
          components: {
            default: Menu,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-currencies",
          path: "management/currencies",
          components: {
            default: Currency,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loan-departments",
          path: "management/loan-departments",
          components: {
            default: LoanDepartment,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loan-progress-types",
          path: "management/loan-progress-types",
          components: {
            default: LoanProgressType,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loan-types",
          path: "management/loan-types",
          components: {
            default: LoanType,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loans",
          path: "management/loans",
          components: {
            default: Loan,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loan-approvals",
          path: "management/loan-approvals",
          components: {
            default: LoanApproval,
            pageLoad: PageLoad,
          },
        },
        {
          name: "my-tasks-approval-lists",
          path: "my-tasks/approval-lists",
          components: {
            default: MyApprovalList,
            pageLoad: PageLoad,
          },
        },
        {
          name: "reports",
          path: "reports",
          components: {
            default: Report,
            pageLoad: PageLoad,
          },
        },
        {
          name: "my-profile",
          path: "my-profile",
          components: {
            default: MyProfile,
            pageLoad: PageLoad,
          },
        },
      ],
    },
  ],
} satisfies RouterConfig;
