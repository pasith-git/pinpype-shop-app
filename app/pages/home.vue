<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import { apiPath } from "~/constants/api.constant";
import type Menu from "~/interfaces/models/menu.model";
import type { Report } from "~/interfaces/models/report.model";
import type Response from "~/interfaces/models/response.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";
import type DataTableFilter from "~/types/dataTableFilter";
import { generateBreadcrumb } from "~/utils/feature";
import MenuCard from "~/views/cards/MenuCard.vue";
import MyPackageCard from "~/views/cards/MyPackageCard.vue";
import ShopTrackingUserCard from "~/views/cards/ShopCard.vue";
import TotalCard from "~/views/cards/TotalCard.vue";

const { addToast } = useToast();

const { $shopFetch } = useNuxtApp();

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
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      menus.value = generateFlattenMenu(data.response._data.data);
    },
    onRefresh() {
      menuRefresh();
    },
  }),
);

const myPackages = ref<ShopTrackingUser[]>([]);

const {
  data: myShopData,
  status: myShopDataStatus,
  refresh: myShopRefresh,
} = useAsyncData(`myPackages:${dataTableFilters.value}`, () =>
  $shopFetch<Response<ShopTrackingUser[]>>(apiPath.features.myPackages, {
    query: {
      filter_equal_by_is_active: true,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      myPackages.value = data.response._data.data;
    },
    onRefresh() {
      myShopRefresh();
    },
  }),
);
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <div class="home overflow-auto p-1 h-full">
      <div class="go-to-cards">
        <div class="menus mb-3 font-bold text-lg">Your packages</div>
        <div
          class="grid gap-3 grid-cols-1 xs-grid-cols-1 sm-grid-cols-2 md-grid-cols-3 lg-grid-cols-4 xl-grid-cols-6 2xl-grid-cols-6"
        >
          <MyPackageCard
            v-bind="myPackage"
            v-for="(myPackage, index) in myPackages"
            :key="index"
            :no="index + 1"
          />
        </div>
      </div>
    </div>
  </PreLoad>
</template>
