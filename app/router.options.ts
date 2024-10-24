import type { RouterConfig } from "nuxt/schema";
import Login from "./pages/auth/Signin.vue";
import Signup from "./pages/auth/Signup.vue";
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
import MyApprovalList from "./pages/my-tasks/myApprovalList.vue";
import Report from "./pages/report/report.vue";

export default {
  routes: (_routes) => [
    {
      path: "/home",
      component: Home,
    },
    {
      name: "unauthenticated-layout",
      path: "/",
      meta: {
        middleware: "unauth",
        layout: "unauthen",
      },
      children: [
        {
          name: "auth.sign-in",
          path: "sign-in",
          component: Login,
        },
        {
          name: "auth.sign-up",
          path: "sign-up",
          component: Signup,
        },
      ],
    },

    {
      name: "default-layout",
      path: "/",
      meta: {
        middleware: "auth",
        layout: "admin",
      },
      children: [
        {
          name: "management-home",
          path: "management/home",
          component: ManagementHome,
        },
        {
          name: "management-users",
          path: "management/users",
          component: User,
        },
        {
          name: "management-role",
          path: "management/roles",
          component: Role,
        },
        {
          name: "management-group",
          path: "management/groups",
          component: Group,
        },
        {
          name: "management-permissions",
          path: "management/permissions",
          component: Permission,
        },
        {
          name: "management-menus",
          path: "management/menus",
          component: Menu,
        },
        {
          name: "management-currencies",
          path: "management/currencies",
          component: Currency,
        },
        {
          name: "management-loan-departments",
          path: "management/loan-departments",
          component: LoanDepartment,
        },
        {
          name: "management-loan-progress-types",
          path: "management/loan-progress-types",
          component: LoanProgressType,
        },
        {
          name: "management-loan-types",
          path: "management/loan-types",
          component: LoanType,
        },
        {
          name: "management-loans",
          path: "management/loans",
          component: Loan,
        },
        {
          name: "management-loan-approvals",
          path: "management/loan-approvals",
          component: LoanApproval,
        },
        {
          name: "my-tasks-approval-lists",
          path: "my-tasks/approval-lists",
          component: MyApprovalList,
        },
        {
          name: "reports",
          path: "reports",
          component: Report,
        },
      ],
    },
  ],
} satisfies RouterConfig;
