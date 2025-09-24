<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import { apiPath } from "~/constants/api.constant";
import type Menu from "~/interfaces/models/menu.model";
import type Response from "~/interfaces/models/response.model";
import type Shop from "~/interfaces/models/shop.model";
import type ShopTracking from "~/interfaces/models/ShopTracking.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";
import { usePreAuthStore } from "~/store/preAuth";
import type DataTableFilter from "~/types/dataTableFilter";
import { generateBreadcrumb } from "~/utils/feature";
import MenuCard from "~/views/cards/MenuCard.vue";
import ShopCard from "~/views/cards/ShopCard.vue";

const { addToast } = useToast();

const { $shopFetch } = useNuxtApp();

const route = useRoute();

const preAuthStore = usePreAuthStore();

const dataTableFilters = ref<DataTableFilter>();

const rowStatus = ref<RowStatus>("idle");

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "Home", url: "/" },
  ]),
);

const {
  value: reportDataTableFilters,
  update: updateReportDataTableFilters,
  reset: resetReportDataTableFilters,
  nonUndefinedValue: nonUndefinedDataTableFilters,
} = useRefRef<any>({
  name: "data_filters",
});

const menus = ref<Menu[]>([]);

const {
  data: menuData,
  status: menuDataStatus,
  refresh: menuRefresh,
} = useAsyncData(`menuDataDashboard:${dataTableFilters.value}`, () =>
  $shopFetch<Response<Menu[]>>(apiPath.menu.getAll, {
    query: {
      filter_equal_by_is_active: true,
      filter_equal_by_shop_package_payment_id: route.params.pid,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      menus.value = generateFlattenMenu(data.response._data.data).map((v) => ({
        ...v,
        url: "/" + combineUrl(v.url, `${route.params.pid}`),
      }));
    },
    onRefresh() {
      menuRefresh();
    },
  }),
);

const myShops = ref<ShopTrackingUser[]>();

const {
  data: myShopData,
  status: myShopDataStatus,
  refresh: myShopRefresh,
} = useAsyncData(`myShops:${dataTableFilters.value}`, () =>
  $shopFetch<Response<ShopTracking[]>>(apiPath.features.myShops, {
    query: {},
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      myShops.value = data.response._data.data;
    },
    onRefresh() {
      myShopRefresh();
    },
  }),
);

async function onAcceptingShop(inputData: Shop) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(`Accepting the shop "${inputData.name}" successfully"`, "success");
        myShopRefresh();
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    const res = await $shopFetch<Response<any>>(
      apiPath.features.acceptUsers + "/" + inputData.shop_tracking_user.id,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "PUT",
        body: {
          shop_package_payment_id: route.params.pid,
        },
      },
    );
    handleResponse(res);
  } finally {
  }
}
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb">
      <Breadcrumb :breadcrumbList />
    </div>
    <div class="home overflow-auto p-1 h-full">
      <div class="go-to-cards mt-4">
        <div class="menus mb-3 font-bold text-lg">My shops</div>
        <div
          class="grid gap-3 xs-grid-cols-1 sm-grid-cols-2 md-grid-cols-3 lg-grid-cols-5 2xl-grid-cols-6 gap-x-3"
        >
          <ShopCard
            @onAcceptingShop="onAcceptingShop"
            v-bind="myShop"
            v-for="(myShop, index) in myShops || []"
            :key="index"
            :no="index + 1"
          />
        </div>
        <NuxtLink
          v-if="myShops !== undefined && myShops.length === 0"
          :to="`/management/shops/${route.params.pid}`"
          class="rounded-lg bg-blue-500 px-4 py-2 text-white font-medium shadow-md hover:bg-blue-600 hover:shadow-lg transition mt-3"
        >
          Create a Shop
        </NuxtLink>
      </div>
      <div class="go-to-cards">
        <div class="menus mb-3 font-bold text-lg mt-5">Menus</div>
        <div
          class="grid gap-3 xs-grid-cols-1 sm-grid-cols-2 md-grid-cols-3 lg-grid-cols-5 2xl-grid-cols-6 gap-x-3"
        >
          <MenuCard v-bind="menu" v-for="(menu, index) in menus" :key="index" :no="index + 1" />
        </div>
      </div>
    </div>
  </PreLoad>
</template>
