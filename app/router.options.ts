import type { RouterConfig } from "nuxt/schema";
import AdminLayout from "./components/layouts/AdminLayout.vue";
import UnAuth from "./components/layouts/UnAuth.vue";
import PageLoad from "./components/loaders/PageLoad.vue";
import Login from "./pages/auth/signin.vue";
import Signup from "./pages/auth/signup.vue";
import Center from "./pages/center.vue";
import ContactUs from "./pages/contactUs.vue";
import Dashboard from "./pages/dashboard.vue";
import Home from "./pages/home.vue";
import Brand from "./pages/management/brand.vue";
import Category from "./pages/management/category.vue";
import Product from "./pages/management/product.vue";
import ProductGallery from "./pages/management/productGallery.vue";
import ProductStock from "./pages/management/productStock.vue";
import ProductType from "./pages/management/productType.vue";
import Shop from "./pages/management/shop.vue";
import Size from "./pages/management/size.vue";
import Table from "./pages/management/table.vue";
import User from "./pages/management/user.vue";
import Order from "./pages/order.vue";
import OrderReport from "./pages/orderReport.vue";
import Pricing from "./pages/pricing.vue";
import ViewTable from "./pages/viewTable.vue";
import ProductExtraOption from "./pages/management/productExtraOption.vue";
import MyProfile from "./pages/myProfile.vue";
import Preview from "./pages/preview.vue";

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
        {
          name: "home2",
          path: "/:pid",
          components: {
            default: Home,
            pageLoad: PageLoad,
          },
        },
        {
          name: "view-tables",
          path: "/view-tables/:pid/:sid",
          components: {
            default: ViewTable,
            pageLoad: PageLoad,
          },
        },
        {
          name: "management",
          path: "",
          children: [
            {
              name: "center",
              path: "/center/:pid",
              components: {
                default: Center,
                pageLoad: PageLoad,
              },
            },
            {
              name: "dashboard",
              path: "/dashboard/:pid",
              components: {
                default: Dashboard,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-orders",
              path: "/management/orders/:pid/:sid",
              components: {
                default: OrderReport,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-tables",
              path: "/management/tables/:pid/:sid",
              components: {
                default: Table,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-users",
              path: "/management/users/:pid",
              components: {
                default: User,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-brands",
              path: "/management/brands/:pid",
              components: {
                default: Brand,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-categories",
              path: "/management/categories/:pid",
              components: {
                default: Category,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-types",
              path: "/management/types/:pid",
              components: {
                default: ProductType,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-sizes",
              path: "/management/sizes/:pid",
              components: {
                default: Size,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-products",
              path: "/management/products/:pid",
              components: {
                default: Product,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-product-stocks",
              path: "/management/product-stocks/:pid/:sid",
              components: {
                default: ProductStock,
                pageLoad: PageLoad,
              },
            },
            {
              name: "management-product-galleries",
              path: "/management/product-galleries/:pid",
              components: {
                default: ProductGallery,
                pageLoad: PageLoad,
              },
            },

            {
              name: "management-extra-options",
              path: "/management/extra-options/:pid",
              components: {
                default: ProductExtraOption,
                pageLoad: PageLoad,
              },
            },

            {
              name: "management-shops",
              path: "/management/shops/:pid",
              components: {
                default: Shop,
                pageLoad: PageLoad,
              },
            },
            {
              name: "orders",
              path: "/orders/:pid/:sid",
              components: {
                default: Order,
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
              name: "pricing",
              path: "/pricing",
              components: {
                default: Pricing,
                pageLoad: PageLoad,
              },
            },
            {
              name: "contact",
              path: "/contact",
              components: {
                default: ContactUs,
                pageLoad: PageLoad,
              },
            },
            {
              name: "my-profile2",
              path: "/my-profile/:pid",
              components: {
                default: MyProfile,
                pageLoad: PageLoad,
              },
            },
            {
              name: "pricing2",
              path: "/pricing/:pid",
              components: {
                default: Pricing,
                pageLoad: PageLoad,
              },
            },
            {
              name: "contact2",
              path: "/contact/:pid",
              components: {
                default: ContactUs,
                pageLoad: PageLoad,
              },
            },
          ],
        },
      ],
    },

    {
      name: "preview",
      path: "/preview",
      components: {
        default: Preview,
      },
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
