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
import TelecomSummary from "./pages/telecom/telecomSummary.vue";
import Session from "./pages/management/session.vue";
import TelecomComparingFiles from "./pages/telecom/telecomComparingFiles.vue";
import TelecomCheckingBalances from "./pages/telecom/telecomCheckingBalances.vue";
import TelecomUploadedFiles from "./pages/telecom/telecomUploadedFiles.vue";
import TelecomSearchDetails from "./pages/telecom/telecomSearchDetails.vue";
import TelecomCheckingPending from "./pages/telecom/telecomCheckingPending.vue";
import ContactUs from "./pages/contactUs.vue";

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
        {
          name: "contact-us",
          path: "/contact-us",
          components: {
            default: ContactUs,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management",
          path: "/management",
          children: [
            {
              name: "management-users",
              path: "users",
              components: {
                default: User,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-role",
              path: "roles",
              components: {
                default: Role,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-sessions",
              path: "sessions",
              components: {
                default: Session,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-menus",
              path: "menus",
              components: {
                default: Menu,
                pageLoad: PageLoad,
              },
            },
          ],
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
          name: "telecom-comparing-files",
          path: "/telecom-comparing-files",
          components: {
            default: TelecomComparingFiles,
            pageLoad: PageLoad,
          },
        },
        {
          name: "telecom-checking-balances",
          path: "/telecom-checking-balances",
          components: {
            default: TelecomCheckingBalances,
            pageLoad: PageLoad,
          },
        },
        {
          name: "telecom-uploaded-files",
          path: "/telecom-uploaded-files",
          components: {
            default: TelecomUploadedFiles,
            pageLoad: PageLoad,
          },
        },
        {
          name: "telecom-searching-details",
          path: "/telecom-searching-details",
          components: {
            default: TelecomSearchDetails,
            pageLoad: PageLoad,
          },
        },
        {
          name: "telecom-checking-pending",
          path: "/telecom-checking-pending",
          components: {
            default: TelecomCheckingPending,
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
