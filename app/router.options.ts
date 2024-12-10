import type { RouterConfig } from "nuxt/schema";
import Admin from "./components/layouts/Admin.vue";
import PageLoad from "./components/loaders/PageLoad.vue";
import Login from "./pages/auth/signin.vue";
import Signup from "./pages/auth/signup.vue";
import Currency from "./pages/management/currency.vue";
import Group from "./pages/management/group.vue";
import Loan from "./pages/management/loan.vue";
import LoanApproval from "./pages/management/loanApproval.vue";
import LoanDepartment from "./pages/management/loanDepartment.vue";
import LoanProgressType from "./pages/management/loanProgressType.vue";
import LoanType from "./pages/management/loanType.vue";
import Menu from "./pages/management/menu.vue";
import Permission from "./pages/management/permission.vue";
import Role from "./pages/management/role.vue";
import MyProfile from "./pages/myProfile.vue";
import MyApprovalList from "./pages/my-tasks/myApprovalList.vue";
import Report from "./pages/report/report.vue";
import UnAuth from "./components/layouts/UnAuth.vue";
import User from "./pages/management/user.vue";
import Home from "./pages/home.vue";
import AboutUs from "./pages/aboutUs.vue";
import LoanDetails from "./pages/loanDetails.vue";
import LoanOverview from "./pages/loanOverview.vue";
import LoanOverviewDetails from "./pages/loanOverviewDetails.vue";

export default {
  routes: (_routes) => [
    // {
    //   name: "user-not-active",
    //   path: "/user-not-active",
    //   components: {
    //     default: () => import("@/components/notActive.vue"),
    //     pageLoad: PageLoad,
    //   },
    // },
    {
      name: "default-layout",
      path: "",
      meta: {
        middleware: "auth",
      },
      component: Admin,
      children: [
        {
          name: "home",
          path: "",
          components: {
            default: Home,
            pageLoad: PageLoad,
          },
        },
        {
          name: "about-us",
          path: "/about-us",
          components: {
            default: AboutUs,
            pageLoad: PageLoad,
          },
        },
        {
          name: "loan-overview-dn",
          path: "/loan-overview/:dn",
          components: {
            default: LoanOverviewDetails,
            pageLoad: PageLoad,
          },
        },
        {
          name: "loan-overview",
          path: "/loan-overview",
          components: {
            default: LoanOverview,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-users",
          path: "/management/users",
          components: {
            default: User,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-users",
          path: "/management/users",
          components: {
            default: User,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-role",
          path: "/management/roles",
          components: {
            default: Role,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-group",
          path: "/management/groups",
          components: {
            default: Group,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-permissions",
          path: "/management/permissions",
          components: {
            default: Permission,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-menus",
          path: "/management/menus",
          components: {
            default: Menu,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-currencies",
          path: "/management/currencies",
          components: {
            default: Currency,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loan-departments",
          path: "/management/loan-departments",
          components: {
            default: LoanDepartment,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loan-progress-types",
          path: "/management/loan-progress-types",
          components: {
            default: LoanProgressType,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loan-types",
          path: "/management/loan-types",
          components: {
            default: LoanType,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loans",
          path: "/management/loans",
          components: {
            default: Loan,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loan-approvals",
          path: "/management/loan-approvals",
          components: {
            default: LoanApproval,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management-loan-pending-approvals",
          path: "/management/loan-pending-approvals",
          components: {
            default: () => import("./pages/management/loanPendingApproval.vue"),
            pageLoad: PageLoad,
          },
        },
        {
          name: "my-tasks-approval-lists",
          path: "/my-tasks/approval-lists",
          components: {
            default: MyApprovalList,
            pageLoad: PageLoad,
          },
        },
        {
          name: "reports",
          path: "/reports",
          components: {
            default: Report,
            pageLoad: PageLoad,
          },
        },
        {
          name: "my-profile",
          path: "/my-profile",
          components: {
            default: MyProfile,
            pageLoad: PageLoad,
          },
        },
        {
          name: "loan-details",
          path: "/loan-details/:id",
          components: {
            default: LoanDetails,
            pageLoad: PageLoad,
          },
        },
      ],
    },

    {
      name: "unauthenticated-layout",
      path: "",
      component: UnAuth,
      children: [
        {
          name: "sign-in",
          path: "/sign-in",
          meta: {
            middleware: "unauth",
          },
          components: {
            default: Login,
            pageLoad: PageLoad,
          },
        },
        {
          name: "sign-up",
          path: "/sign-up",
          meta: {
            middleware: "unauth",
          },
          components: {
            default: Signup,
            pageLoad: PageLoad,
          },
        },
      ],
    },
  ],
} satisfies RouterConfig;
