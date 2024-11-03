<script setup lang="ts">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import type DataTableFilter from "@/types/dataTableFilter";
import Breadcrumb from "~/components/Breadcrumb.vue";
import MenuCard from "~/components/card/MenuCard.vue";
import TotalCard from "~/components/card/TotalCard.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import PreLoad from "~/components/PreLoad.vue";
import type Menu from "~/interfaces/models/menu.model";
import type { ReportOverall } from "~/interfaces/models/report.model";
import { generateUniqueMenuItemsWithUrl } from "~/utils/menu";

const breadcrumbList = ref(
  generateBreadcrumb([{ name: "home", url: "/", onlyIcon: "ic:baseline-home" }]),
);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>();

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountReportLoans = ref("");
const numberOfRowPerPage = ref(15);

const {
  data: reportOverallData,
  status: reportOverallStatus,
  refresh: reportOverallRefresh,
} = useAsyncData(`reportTotalData:${dataTableFilters.value}`, () =>
  $ppFetch<Response<ReportOverall>>(apiPath.report.overall, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse() {
      rowStatus.value = "found";
    },
    onRefresh() {
      reportOverallRefresh();
    },
  }),
);

const reportOverallNames: Record<string, any> = {
  loan_count: {
    title: "Total Loans",
    icon: "solar:document-add-bold",
    color: "#11C1A2",
  },
  user_count: {
    title: "Total Users",
    icon: "mingcute:user-4-fill",
    color: "#3366C2",
  },
  loan_department_count: {
    title: "Total Loan Departments",
    icon: "mingcute:department-line",
    color: "#7CB8EA",
  },

  loan_approval_pending_count: {
    title: "Total Loan Approvals (Pending)",
    icon: "hugeicons:validation-approval",
    color: "#E8558C",
  },
};

const menus = ref<Menu[]>([]);

const {
  data: menuData,
  status: menuDataStatus,
  refresh: menuRefresh,
} = useAsyncData(`menuData:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Menu[]>>(apiPath.menu.getAll, {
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
    <template v-if="rowStatus === 'loading'">
      <Spinner01 />
    </template>
    <template v-else>
      <div class="home-wrapper rounded-md overflow-auto grid p-0.5">
        <div
          class="grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-3 2xl-grid-cols-4 md:gap-x-3"
        >
          <TotalCard
            :title="reportOverallNames[reportOverallName].title"
            :color="reportOverallNames[reportOverallName].color"
            :icon="reportOverallNames[reportOverallName].icon"
            :count="reportOverallData?.data[reportOverallName as keyof ReportOverall]"
            v-for="(reportOverallName, index) in Object.keys(reportOverallNames)"
            :key="index"
          />
        </div>
        <div class="menus mt-5 mb-3 font-bold text-lg">Menus</div>
        <div
          class="grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-4 2xl-grid-cols-6 md:gap-x-3"
        >
          <MenuCard v-bind="menu" v-for="(menu, index) in menus" :key="index" />
        </div>
      </div>
    </template>
  </PreLoad>
</template>
