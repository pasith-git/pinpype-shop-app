import type { RouterConfig } from "nuxt/schema";
import AdminLayout from "./components/layouts/AdminLayout.vue";
import UnAuth from "./components/layouts/UnAuth.vue";
import PageLoad from "./components/loaders/PageLoad.vue";
import AboutUs from "./pages/aboutUs.vue";
import Login from "./pages/auth/signin.vue";
import Signup from "./pages/auth/signup.vue";
import Home from "./pages/home.vue";
import Menu from "./pages/management/menu.vue";
import Role from "./pages/management/role.vue";
import User from "./pages/management/user.vue";
import MyProfile from "./pages/myProfile.vue";
import ModificationDocument from "./pages/management/modificationDocument.vue";
import ContractDocument from "./pages/management/contractDocument.vue";
import DatePickerV1 from "./components/date-picker/DatePickerV1.vue";
import TelecomSummary from "./pages/summary/telecomSummary.vue";
import Session from "./pages/management/session.vue";

export default {
  routes: (_routes) => [
    {
      name: "test",
      path: "/test",
      component: DatePickerV1,
    },
    {
      name: "default-layout",
      path: "",
      meta: {
        middleware: "auth",
      },
      component: AdminLayout,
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
        /* {
          name: "loan-overview-dn",
          path: "/loan-overview/:dn",
          components: {
            default: LoanOverviewDetails,
            pageLoad: PageLoad,
          },
        }, */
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
          name: "management-sessions",
          path: "/management/sessions",
          components: {
            default: Session,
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
          name: "upload-modification-documents",
          path: "/upload-modification-documents",
          components: {
            default: ModificationDocument,
            pageLoad: PageLoad,
          },
        },
        {
          name: "telecom-summary",
          path: "/telecom-summary",
          components: {
            default: TelecomSummary,
            pageLoad: PageLoad,
          },
        },
        {
          name: "upload-contract-documents",
          path: "/upload-contract-documents",
          components: {
            default: ContractDocument,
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
      ],
    },

    {
      name: "unauthenticated-layout",
      path: "",
      component: UnAuth,
      meta: {
        middleware: "unauth",
      },
      children: [
        {
          name: "sign-in",
          path: "/sign-in",
          components: {
            default: Login,
            pageLoad: PageLoad,
          },
        },
        {
          name: "sign-up",
          path: "/sign-up",
          components: {
            default: Signup,
            pageLoad: PageLoad,
          },
        },
      ],
    },
  ],
} satisfies RouterConfig;
