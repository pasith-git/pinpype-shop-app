<script setup lang="ts">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Menu from "@/interfaces/models/menu.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createdMenuSchema, updatedMenuSchema } from "@/schemas/menu.schema";
import type { DynamicField } from "@/types/field";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import { storeToRefs } from "pinia";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DataNotFound from "~/components/DataNotFound.vue";
import Null from "~/components/feature/Null.vue";
import TrueOrFalse from "~/components/features/TrueOrFalse.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import type Role from "~/interfaces/models/role.model";
import { RoleSystem } from "~/interfaces/models/role.model";
import type User from "~/interfaces/models/user.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { dynamicMultiSort, filterArrayObjectByKey } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { hasAtLeastOnePermissionOrRole } from "~/utils/permission";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import MenuParentDataTable from "~/views/data-table/MenuParentDataTable.vue";

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = ref(false);

watch(
  preAuth.activeUser,
  (v) => {
    isRoleAllowed.value = hasAtLeastOnePermissionOrRole(
      [RoleSystem.SUPERADMIN],
      v?.role_names || [],
    );
  },
  { immediate: true },
);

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

const totalCountMenus = ref("");

const {
  data: userData,
  status,
  refresh: menuRefresh,
} = useAsyncData(`user-bp-team:${dataTableFilters.value}`, () =>
  $ppFetch<Response<User[]>>(apiPath.user.getBpTeam, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      isRoleAllowed.value = true;
      const xTotalLength = context.response.headers.get("X-total-length");

      totalCountMenus.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountMenus.value) {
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
      menuRefresh();
    },
  }),
);
</script>

<template>
  <div class="bp-team-info">
    <DataNotFound v-if="rowStatus === 'not found'" />
    <div
      class="total-cards col-span-full grid sm:gap-y-4 gap-2 grid-cols-1 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-3 2xl-grid-cols-5 2xl-grid-cols-5 md:gap-x-4"
    >
      <div
        class="bp-team-card amazon-shadow rounded-md text-white bg-white relative"
        v-for="(data, i) in userData?.data || []"
        :key="i"
      >
        <div
          class="absolute top-0 left-1/2 -translate-1/2 flex p-[1px] rounded-full text-[var(--default-bp-main-color)] bg-white"
        >
          <Icon
            icon="ic:round-admin-panel-settings"
            height="none"
            :style="{ width: '30px', height: `30px` }"
          />
        </div>

        <div class="bg-[var(--default-bp-main-color)] p-2 m-[1px] rounded-md">
          <div class="flex gap-2">
            <Icon
              icon="fluent:call-24-filled"
              height="none"
              :style="{ width: '20px', height: `24px` }"
            />
            <span>{{ data.fullname || "N/A" }}</span>
          </div>
          <div class="mt-1">
            <span>ເບີໂທຕິດຕໍ່:</span>
            <span class="font-bold">{{ data.phone_number || "N/A" }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
