import type { RouterConfig } from "nuxt/schema";
import AdminLayout from "./components/layouts/AdminLayout.vue";
import UnAuth from "./components/layouts/UnAuth.vue";
import PageLoad from "./components/loaders/PageLoad.vue";
import Login from "./pages/auth/signin.vue";
import Signup from "./pages/auth/signup.vue";
import ContactUs from "./pages/contactUs.vue";
import Guide from "./pages/guide.vue";
import Home from "./pages/home.vue";
import ManagementGuide from "./pages/management/guide.vue";
import MapFile from "./pages/management/mapFile.vue";
import Menu from "./pages/management/menu.vue";
import Role from "./pages/management/role.vue";
import Session from "./pages/management/session.vue";
import User from "./pages/management/user.vue";
import MyProfile from "./pages/myProfile.vue";
import TelecomCheckingBalances from "./pages/telecom/telecomCheckingBalances.vue";
import TelecomCheckingPending from "./pages/telecom/telecomCheckingPending.vue";
import TelecomComparingFiles from "./pages/telecom/telecomComparingFiles.vue";
import TelecomSearchDetails from "./pages/telecom/telecomSearchDetails.vue";
import TelecomSummary from "./pages/telecom/telecomSummary.vue";
import TelecomUploadedFiles from "./pages/telecom/telecomUploadedFiles.vue";
import TelecomSearchRefunded from "./pages/telecom/TelecomSearchRefunded.vue";
import TelecomSearchPaid from "./pages/telecom/TelecomSearchPaid.vue";
import Support from "./pages/support.vue";
import ContractDocument from "./pages/management/contractDocument.vue";

export default {
  routes: (_routes) => [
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
        /* {
          name: "supports",
          path: "/supports",
          components: {
            default: Support,
            pageLoad: PageLoad,
          },
        }, */
        {
          name: "guide",
          path: "/guide",
          components: {
            default: Guide,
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
          path: "",
          children: [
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
              name: "management-map-files",
              path: "/management/map-files",
              components: {
                default: MapFile,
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
          ],
        },

        /* {
          name: "upload-modification-documents",
          path: "/upload-modification-documents",
          components: {
            default: ModificationDocument,
            pageLoad: PageLoad,
          },
        }, */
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
          name: "guides",
          path: "/management/guides",
          components: {
            default: ManagementGuide,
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
          name: "telecom-summary-refunded",
          path: "/telecom-summary-refunded",
          components: {
            default: TelecomSearchRefunded,
            pageLoad: PageLoad,
          },
        },
        {
          name: "telecom-summary-paid",
          path: "/telecom-summary-paid",
          components: {
            default: TelecomSearchPaid,
            pageLoad: PageLoad,
          },
        },
        /*  {
          name: "upload-contract-documents",
          path: "/upload-contract-documents",
          components: {
            default: ContractDocument,
            pageLoad: PageLoad,
          },
        }, */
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
