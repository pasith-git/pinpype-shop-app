<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import { apiPath } from "~/constants/api.constant";
import type Menu from "~/interfaces/models/menu.model";
import type { Report } from "~/interfaces/models/report.model";
import type Response from "~/interfaces/models/response.model";
import type DataTableFilter from "~/types/dataTableFilter";
import { generateBreadcrumb } from "~/utils/feature";
import SupportCard from "~/views/cards/SupportCard.vue";

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>();

const rowStatus = ref<RowStatus>("idle");

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "supports", url: "/supports" },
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

const supportList = ref([
  {
    no: 1,
    title: "ໄຟຟ້າ (Rerun)",
  },
]);
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <div class="home overflow-auto p-1 h-full">
      <div class="support-cards">
        <div
          class="grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-3 2xl-grid-cols-4 md:gap-x-3"
        >
          <SupportCard v-bind="s" v-for="(s, index) in supportList" :key="index" :no="index + 1" />
        </div>
      </div>
    </div>
  </PreLoad>
</template>
