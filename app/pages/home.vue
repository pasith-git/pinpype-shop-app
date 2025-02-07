<script setup lang="ts">
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import type Menu from "~/interfaces/models/menu.model";
import type DataTableFilter from "~/types/dataTableFilter";
import { generateBreadcrumb } from "~/utils/feature";
import GoToCard from "~/views/cards/GoToCard.vue";
import TotalCard from "~/views/cards/TotalCard.vue";
import { useToast } from "@/lib/toast/useToast";
import type Response from "~/interfaces/models/response.model";
import { apiPath } from "~/constants/api.constant";
import MenuCard from "~/views/cards/MenuCard.vue";
import type { Report } from "~/interfaces/models/report.model";

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>();

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountReportLoans = ref("");
const numberOfRowPerPage = ref(15);

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ຫນ້າຫຼັກ", url: "/" },
  ]),
);

const goToCards = ref([
  { title: "ການຈັດການຂອງຂ້ອຍ", url: "/management" },
  { title: "test", url: "/management", bgColor: "var(--default-failed)" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management", bgColor: "#4796ff" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
]);

const {
  value: reportDataTableFilters,
  update: updateReportDataTableFilters,
  reset: resetReportDataTableFilters,
  nonUndefinedValue: nonUndefinedDataTableFilters,
} = useRefRef<any>({
  name: "data_filters",
});

const {
  data: reportData,
  status,
  refresh: productStockRefresh,
} = useAsyncData(`reports:${nonUndefinedDataTableFilters.value}`, () =>
  $ppFetch<Response<Report>>(apiPath.report.getAll, {
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      rowStatus.value = "found";
    },
    onResponseError() {
      rowStatus.value = "not found";
    },
    onRefresh() {
      productStockRefresh();
    },
  }),
);

const menus = ref<Menu[]>([]);

const {
  data: menuData,
  status: menuDataStatus,
  refresh: menuRefresh,
} = useAsyncData(`menuDataDashboard:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Menu[]>>(apiPath.menu.getAll, {
    query: {
      filter_equal_by_is_active: true,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      menus.value = generateUniqueMenuItemsWithUrl(data.response._data.data);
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
      <div
        class="total-cards col-span-full grid sm:gap-y-4 gap-2 grid-cols-1 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-3 2xl-grid-cols-5 2xl-grid-cols-5 md:gap-x-4"
      >
        <TotalCard
          title="ຜູ້ໃຊ້ (active)"
          :total-count="reportData?.data.user_total || 0"
          link="/management/users"
        />
        <TotalCard
          :barProps="{
            class: 'bg-green-500',
          }"
          title="ເມນູ (active)"
          :total-count="reportData?.data.menu_total || 0"
          link="/management/products"
        />
      </div>
      <div class="go-to-cards mt-4">
        <div class="menus mt-5 mb-3 font-bold text-lg">ເມນູທັງໝົດ</div>
        <div
          class="grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-4 2xl-grid-cols-6 md:gap-x-3"
        >
          <MenuCard v-bind="menu" v-for="(menu, index) in menus" :key="index" :no="index + 1" />
        </div>
      </div>
    </div>
  </PreLoad>
</template>
