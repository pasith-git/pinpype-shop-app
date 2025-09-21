<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import DatePicker from "primevue/datepicker";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import { apiPath } from "~/constants/api.constant";
import type Menu from "~/interfaces/models/menu.model";
import type { Order } from "~/interfaces/models/order.model";
import type { Report } from "~/interfaces/models/report.model";
import type Response from "~/interfaces/models/response.model";
import type ShopTracking from "~/interfaces/models/ShopTracking.model";
import dayjs from "@/helpers/dayjs.helper";
import type DataTableFilter from "~/types/dataTableFilter";
import { generateBreadcrumb } from "~/utils/feature";
import TotalCard from "~/views/cards/TotalCard.vue";
import OrderBar from "~/views/charts/OrderBar.vue";
import TopNProductList from "~/views/charts/TopNProductList.vue";
import TodayTopProduct from "~/views/charts/TodayTopProduct.vue";
import Select from "primevue/select";

const { addToast } = useToast();

const { $shopFetch } = useNuxtApp();

const route = useRoute();

const dataTableFilters = useRefRef<any>({
  filter_order_details_date_between_by_created_at: [],
});

const rowStatus = ref<RowStatus>("idle");

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "dashboard", url: "/" },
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
const dates = ref([]);

const {
  data: menuData,
  status: menuDataStatus,
  refresh: menuRefresh,
} = useAsyncData(`menuDataDashboard:${dataTableFilters.value}`, () =>
  $shopFetch<Response<Menu[]>>(apiPath.menu.getAll, {
    query: {
      filter_equal_by_is_active: true,
      filter_equal_by_shop_package_payment_id: route.params.pid,
      ...(dates.value.length == 2 && {}),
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

const reports = ref<Report[]>([]);
const orderDetailReport = ref<Order[]>([]);

const selectedShops = ref();
const shops = ref([]);

const {
  data: myShopData,
  status: myShopDataStatus,
  refresh: myShopRefresh,
} = useAsyncData(`myShops-db:${dataTableFilters.value}`, () =>
  $shopFetch<Response<ShopTracking[]>>(apiPath.shop.main, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      shops.value = data.response._data.data;
    },
    onRefresh() {
      myShopRefresh();
    },
  }),
);

const {
  data: dashboardData,
  status: dashboardDataStatus,
  refresh: dashboardRefresh,
} = useAsyncData(`dashboard:${dataTableFilters.value}`, () =>
  $shopFetch<Response<ShopTracking[]>>(apiPath.report.dashboard, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
      ...(dates.value.length == 2 && {
        filter_order_details_date_between_by_created_at: dates.value
          .map((d) => dayjs(d).format("DD/MM/YYYY"))
          .join(","),
      }),
      ...(selectedShops.value?.id && {
        filter_equal_by_shop_tracking_id: selectedShops.value?.id,
      }),
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "GET",
    onResponse(data: any) {
      reports.value = Object.entries(data.response._data.data || {})
        .filter(([key]) => !["order_details"].includes(key))
        .map(([key, value]: any) => {
          return {
            name: value.name,
            value: value.value,
            suffix: value.suffix,
          };
        });
      orderDetailReport.value = data.response._data.data.order_details.value;
    },
    onRefresh() {
      dashboardRefresh();
    },
  }),
);

function submitFilterOrderDetailByDate() {
  dashboardRefresh();
}

function resetFilterOrderDetailByDate() {
  dates.value = [];
  selectedShops.value = undefined;
  dashboardRefresh();
}
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb">
      <Breadcrumb :breadcrumbList />
    </div>
    <div class="mt-2">
      <div class="card flex gap-x-2 mb-4">
        <div class="card flex justify-center">
          <Select
            showClear
            v-model="selectedShops"
            :options="shops"
            filter
            optionLabel="name"
            placeholder="Select a shop"
            class="w-full md:w-56"
          >
            <template #value="slotProps">
              <div v-if="slotProps.value" class="flex items-center">
                <div>{{ slotProps.value.name }}</div>
              </div>
              <span v-else>
                {{ slotProps.placeholder }}
              </span>
            </template>
            <template #option="slotProps">
              <div class="flex items-center">
                <div>{{ slotProps.option.name }}</div>
              </div>
            </template>
          </Select>
        </div>
        <DatePicker
          v-model="dates"
          selectionMode="range"
          :manualInput="false"
          placeholder="Find by date"
        />
        <Button label="Submit" @click="submitFilterOrderDetailByDate" severity="success"></Button>
        <Button label="Reset" @click="resetFilterOrderDetailByDate" severity="danger"></Button>
      </div>
      <div
        class="mb-4 total-cards col-span-full grid sm:gap-y-4 gap-2 grid-cols-1 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-3 2xl-grid-cols-5 2xl-grid-cols-5 md:gap-x-4"
      >
        <TotalCard v-for="(report, index) in reports" :key="index" v-bind="report" />
      </div>

      <div class="dashboard overflow-auto p-1 h-full mt-2">
        <div class="go-to-cards">
          <div class="grid gap-3 sm:grid-cols-1 md:grid-cols-1 lg:grid-cols-3 md:gap-x-3">
            <div class="col-span-full">
              <TodayTopProduct :data="orderDetailReport" />
            </div>
            <div class="col-span-2">
              <OrderBar :data="orderDetailReport" />
            </div>
            <div class="col-span-1">
              <TopNProductList :data="orderDetailReport" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </PreLoad>
</template>
