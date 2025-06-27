<script setup lang="tsx">
import { useToast } from "@/lib/toast/useToast";
import { storeToRefs } from "pinia";
import type { RowStatus } from "~/components/table/DataTable.vue";
import { useRefRef } from "~/composables/useRefRef";
import { apiPath } from "~/constants/api.constant";
import type Guide from "~/interfaces/models/guide.model";
import type Response from "~/interfaces/models/response.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import GuideStep from "./GuideStep.vue";

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = ref(false);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const {
  value: dataTableFilters,
  update: updateDataTableFilters,
  nonUndefinedValue: nonUndefinedDataTableFilters,
  reset: resetDataTableFilters,
} = useRefRef({
  name: "data_table_filters",
  limit: undefined as undefined | number,
  filter_global: undefined as undefined | string,
  current_page: 1,
  offset: undefined as undefined | number,
});

const rowStatus = ref<RowStatus>("idle");

const totalCountGuides = ref("");

const {
  data: guideData,
  status,
  refresh: guideRefresh,
} = useAsyncData(`guides:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Guide[]>>(apiPath.guide.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      isRoleAllowed.value = true;
      const xTotalLength = context.response.headers.get("X-total-length");

      totalCountGuides.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountGuides.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError(context: any) {
      if (context.response.status === 403) {
        isRoleAllowed.value = false;
      }
      rowStatus.value = "not found";
    },
    onRefresh() {
      guideRefresh();
    },
  }),
);

const guides = computed(() => {
  return generateGuide(guideData.value?.data || []);
});
</script>

<template>
  <div class="guide-layout flex flex-col gap-y-3">
    <div class="guide" v-for="(data, i) in guides" :key="i">
      <div
        class="guide-item rounded-md border border-solid border-[#d8d8d8] overflow-auto h-full p-4"
      >
        <div class="title font-bold bg-[#3a3a3a] px-3 py-1 rounded text-white w-fit">
          {{ data.title }}
        </div>
        <div class="mt-1">
          <GuideStep :data="data.list" />
          <div v-if="data.list.length === 0" class="font-bold">...</div>
        </div>
      </div>
    </div>
  </div>
</template>
