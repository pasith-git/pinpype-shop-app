<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import Breadcrumb from "~/components/Breadcrumb.vue";
import { Icon } from "@iconify/vue";
import DataNotFound from "~/components/DataNotFound.vue";
import PreLoad from "~/components/PreLoad.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import { apiPath } from "~/constants/api.constant";
import type Menu from "~/interfaces/models/menu.model";
import type { Report } from "~/interfaces/models/report.model";
import type Response from "~/interfaces/models/response.model";
import type ShopTracking from "~/interfaces/models/ShopTracking.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";
import type { Table } from "~/interfaces/models/table.model";
import type DataTableFilter from "~/types/dataTableFilter";
import { generateBreadcrumb } from "~/utils/feature";
import MenuCard from "~/views/cards/MenuCard.vue";
import MyPackageCard from "~/views/cards/MyPackageCard.vue";
import ShopTrackingUserCard from "~/views/cards/ShopCard.vue";
import TotalCard from "~/views/cards/TotalCard.vue";
import Popover from "primevue/popover";
import BillPaper from "~/views/BillPaper.vue";
import type { Order } from "~/interfaces/models/order.model";
import BillPaperPending from "~/views/BillPaperPending.vue";

const { addToast } = useToast();

const route = useRoute();

const { $shopFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>();

const tables = ref<Table[]>([]);

const rowStatus = ref<RowStatus>("idle");

const {
  data: tableData,
  status: tableDataStatus,
  refresh: tableRefresh,
} = useAsyncData(`menuDataDashboard:${dataTableFilters.value}`, () =>
  $shopFetch<Response<Table[]>>(apiPath.table.getAll, {
    query: {
      filter_equal_by_is_active: true,
      filter_equal_by_shop_package_payment_id: route.params.pid,
      filter_equal_by_shop_tracking_id: route.params.sid,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      tables.value = data.response._data.data || [];
    },
    onRefresh() {
      tableRefresh();
    },
  }),
);

const myShop = ref<ShopTrackingUser>();

const {
  data: myShopData,
  status: myShopDataStatus,
  refresh: myShopRefresh,
} = useAsyncData(`myShop:${dataTableFilters.value}`, () =>
  $shopFetch<Response<ShopTrackingUser[]>>(apiPath.shop.main, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
      filter_equal_by_shop_id: route.params.sid,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      myShop.value = data.response._data.data?.[0] || {};
    },
    onRefresh() {
      myShopRefresh();
    },
  }),
);

const breadcrumbList = computed(() =>
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    {
      name: `orders (${myShop.value?.shop_tracking?.name})`,
      url: `/orders/${route.params.pid}/${route.params.sid}`,
    },
    {
      name: "view tables",
      url: `/view-tables/${route.params.pid}/${route.params.sid}`,
    },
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

const activeOrders = ref<Order[]>([]);

const tablesOrderOp = ref();

const toggleTableOrder = (event, inputOrders) => {
  if (inputOrders.length === 0) return;
  activeOrders.value = inputOrders;
  tablesOrderOp.value.toggle(event);
};
</script>
<template>
  <PreLoad>
    <Popover ref="tablesOrderOp">
      <div class="flex flex-col gap-4 w-[27rem] max-h-[650px] p-3">
        <div
          v-for="(order, i) in activeOrders"
          :key="i"
          class="flex flex-col gap-y-6 overflow-y-auto overflow-x-hidden"
        >
          <BillPaperPending :data="order" />
        </div>
      </div>
    </Popover>
    <template v-if="myShop !== undefined && Object.keys(myShop).length > 0">
      <div class="management-breadcrumb mb-4">
        <Breadcrumb :breadcrumbList />
      </div>
      <div class="view-tables overflow-auto p-1 h-full">
        <div
          class="grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-4 2xl-grid-cols-6 md:gap-x-6"
        >
          <div v-for="(table, index) in tables" :key="index" :no="index + 1" class="relative">
            <img
              src="/table_n_chairs.png"
              class="w-full h-auto rounded"
              :alt="`table-${table.name}`"
            />
            <div class="absolute top-0 left-0 p-2 amazon-shadow rounded h-[40px] bg-white">
              <div class="text-center font-bold w-fit hover:scale-125 transition-all">
                {{ table.name }}
              </div>
            </div>
            <div class="absolute top-0 right-0 p-2 amazon-shadow rounded h-[40px] bg-white">
              <OverlayBadge :value="table.orders.length" severity="danger">
                <button
                  class="text-center font-bold w-fit hover:scale-125 transition-all"
                  @click="toggleTableOrder($event, table.orders)"
                >
                  <Icon
                    icon="mingcute:bill-2-line"
                    height="none"
                    :style="{ height: '25px', width: '25px' }"
                  />
                </button>
              </OverlayBadge>
            </div>
            <div class="absolute bottom-0 p-2 bg-white m-2 shadow">
              {{ table.description || "..." }}
            </div>
          </div>
        </div>
        <div v-if="tables.length === 0">
          <DataNotFound />
        </div>
      </div>
    </template>
    <template v-if="myShop !== undefined && Object.keys(myShop || {}).length === 0">
      <DataNotFound />
    </template>
  </PreLoad>
</template>
