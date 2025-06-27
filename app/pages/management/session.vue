<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import { Icon } from "@iconify/vue";
import type Response from "@/interfaces/models/response.model";
import { RoleSystem } from "@/interfaces/models/role.model";
import type Session from "@/interfaces/models/session.model";
import { useToast } from "@/lib/toast/useToast";
import { createdSessionSchema, updatedSessionSchema } from "@/schemas/session.schema";
import type { DynamicField } from "@/types/field";
import { dynamicMultiSort } from "@/utils/array";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { createColumnHelper, type ColumnDef } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { generateBreadcrumb, getUserAgentInfo } from "~/utils/feature";
import { hasAtLeastOnePermissionOrRole } from "~/utils/permission";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import NoPermissionAllowed from "../../components/NoPermissionAllowed.vue";
import SessionUserDataTable from "~/views/data-table/SessionUserDataTable.vue";
import { storeToRefs } from "pinia";

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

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

const isCreating = ref(false);
const isUpdating = ref(false);

const {
  value: dataTableFilters,
  nonUndefinedValue: nonUndefineDdataTableFilters,
  update: updateDataTableFilters,
  reset: resetDataTableFilters,
} = useRefRef({
  offset: undefined as undefined | number,
  name: "data-filters",
  limit: 10,
  current_page: 1,
  filter_global: undefined as undefined | string,
});

const rowStatus = ref<RowStatus>("idle");

const totalCountSessions = ref("");
const {
  data: sessionData,
  status,
  refresh: sessionRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Session[]>>(apiPath.session.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      isRoleAllowed.value = true;
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountSessions.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountSessions.value) {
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
      sessionRefresh();
    },
  }),
);

watch(dataTableFilters, () => {
  sessionRefresh();
});

function sortData(v: Session[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "readable_auth_token_expiry", order: sorts?.["sort_by_auth_token_expiry"] },
    { key: "readable_refresh_token_expiry", order: sorts?.["sort_by_refresh_token_expiry"] },
    { key: "readable_created_at", order: sorts?.["sort_by_created_at"] },
    { key: "readable_updated_at", order: sorts?.["sort_by_updated_at"] },
  ]);
}

function mutateData(v: Session[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.limit
      ? index + 1 + (dataTableFilters.value.current_page - 1) * dataTableFilters.value.limit
      : index + 1,
    readable_created_at: dayjs(value.created_at).format(dateStr.dateTime),
    readable_updated_at: dayjs(value.updated_at).format(dateStr.dateTime),
    readable_auth_token_expiry: dayjs(value.auth_token_expiry).format(dateStr.dateTime),
    readable_refresh_token_expiry: dayjs
      .utc(value.refresh_token_expiry)
      .tz()
      .format(dateStr.dateTime),
    can_delete_row: true,
  }));
}

const data = ref<Session[]>([]);
const originalData = ref<Session[]>([]);

const columnHelper = createColumnHelper<Session>();

const expandColumn = columnHelper.accessor("expand", {
  enableResizing: false,
  header: ({ table }) => {
    return (
      <button
        onClick={table.getToggleAllRowsExpandedHandler()}
        class={{ "flex items-center": true }}
      >
        <Icon
          icon={"fa-solid:angle-right"}
          class={{ "rotate-90": table.getIsAllRowsExpanded(), "flex items-center": true }}
        />
      </button>
    );
  },
  cell: ({ row }) => {
    return (
      <button onClick={row.getToggleExpandedHandler()} class={{ "flex items-center": true }}>
        <Icon
          icon={"fa-solid:angle-right"}
          class={{ "rotate-90": row.getIsExpanded(), "flex items-center": true }}
        />
      </button>
    );
  },
  footer: (props) => props.column.id,
});

const selectColumn = columnHelper.accessor("select", {
  enableResizing: false,
  header: ({ table }: { table: any }) => {
    return h(Checkbox, {
      binary: true,
      modelValue: table.getIsAllRowsSelected(),
      indeterminate: table.getIsSomeRowsSelected(),
      onChange: table.getToggleAllRowsSelectedHandler(),
    });
  },
  cell: ({ row }) => {
    return h(Checkbox, {
      binary: true,
      modelValue: row.getIsSelected(),
      onChange: row.getToggleSelectedHandler(),
    });
  },
  footer: (props) => props.column.id,
});

const mainColumns: ColumnDef<Session, any>[] = [
  columnHelper.accessor("no", {
    enableResizing: false,
    id: "no",
    cell: (info) => info.getValue(),
    header: () => "ລຳດັບ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.ip_address, {
    id: "ip_address",
    cell: (info) => info.getValue(),
    header: "Ip address",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => getUserAgentInfo(row.user_agent), {
    id: "user_agent",
    cell: (info) => info.getValue(),
    header: "User agent",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.auth_token, {
    id: "auth_token",
    cell: (info) => info.getValue(),
    header: "Auth token",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.refresh_token, {
    id: "refresh_token",
    cell: (info) => info.getValue(),
    header: "Refresh token",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_auth_token_expiry, {
    id: "auth_token_expiry",
    cell: (info) => info.getValue(),
    header: "Auth token expiry",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_refresh_token_expiry, {
    id: "refresh_token_expiry",
    cell: (info) => info.getValue(),
    header: "Refresh token expiry",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_created_at, {
    id: "created_at",
    cell: (info) => info.getValue(),
    header: "ສ້າງເມື່ອ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_updated_at, {
    id: "updated_at",
    cell: (info) => info.getValue(),
    header: "ແກ້ໄຂເມື່ອ",
    footer: (props) => props.column.id,
  }),
];

const sessionColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  sessionColumns.value = [
    ...(rowStatus.value === "found" ? [expandColumn] : []),
    ...(rowStatus.value === "found" ? [selectColumn] : []),
    ...mainColumns,
  ];
});

const {
  value: ipAddressFieldFilter,
  update: updateIpAddressFieldFilter,
  reset: resetIpAddressFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_ip_address",
  type: "string",
  label: "Ip address",
  value: "",
  inputAttributes: {
    placeholder: "Ip address",
    class: "h-[40]",
  },
});

const {
  value: userAgentFieldFilter,
  update: updateUserAgentFieldFilter,
  reset: resetUserAgentFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_user_agent",
  type: "string",
  label: "User agent",
  value: "",
  inputAttributes: {
    placeholder: "User agent",
    class: "h-[40]",
  },
});

const {
  value: createdAtBetweenFieldFilter,
  update: updateCreatedAtBetweenFieldFilter,
  reset: resetCreatedAtBetweenFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_date_time_between_by_created_at",
  type: "date",
  label: "ສ້າງເມື່ອ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    showTime: true,
    selectionMode: "range",
    placeholder: "Created at (between)",
    class: "h-[40px]",
  },
});

const {
  value: updatedAtBetweenFieldFilter,
  update: updateUpdatedAtBetweenFieldFilter,
  reset: resetUpdatedAtBetweenFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_date_time_between_by_updated_at",
  type: "date",
  label: "ແກ້ໄຂເມື່ອ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    showTime: true,
    selectionMode: "range",
    placeholder: "Updated at (between)",
    class: "h-[40px]",
  },
});

function handleResetFieldFilters() {
  resetIpAddressFieldFilter();
  resetUserAgentFieldFilter();
  resetCreatedAtBetweenFieldFilter();
  resetUpdatedAtBetweenFieldFilter();
}

const {
  value: noSort,
  update: updateNoSort,
  reset: resetNoSort,
} = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "no",
  value: "",
});

const {
  value: ipAddressFieldSort,
  update: updateIpAddressFieldSort,
  reset: resetIpAddressFieldSort,
} = useRefRef<DynamicField>({
  id: "ip_address",
  name: "sort_by_ip_address",
  type: "sort",
  label: "ip address",
  value: "",
});

const {
  value: userAgentFieldSort,
  update: updateUserAgentFieldSort,
  reset: resetUserAgentFieldSort,
} = useRefRef<DynamicField>({
  id: "user_agent",
  name: "sort_by_user_agent",
  type: "sort",
  label: "user_agent",
  value: "",
});

const {
  value: authTokenExpiryFieldSort,
  update: updateAuthTokenExpiryFieldSort,
  reset: resetAuthTokenExpiryFieldSort,
} = useRefRef<DynamicField>({
  id: "auth_token_expiry",
  name: "sort_by_auth_token_expiry",
  type: "sort",
  label: "auth_token_expiry",
  value: "",
});

const {
  value: refreshTokenExpiryFieldSort,
  update: updateRefreshTokenExpiryFieldSort,
  reset: resetRefreshTokenExpiryFieldSort,
} = useRefRef<DynamicField>({
  id: "refresh_token_expiry",
  name: "sort_by_refresh_token_expiry",
  type: "sort",
  label: "refresh_token_expiry",
  value: "",
});

const {
  value: createdAtFieldSort,
  update: updateCreatedAtFieldSort,
  reset: resetCreatedAtFieldSort,
} = useRefRef<DynamicField>({
  id: "created_at",
  name: "sort_by_created_at",
  type: "sort",
  label: "created_at",
  value: "",
});

const {
  value: updatedAtFieldSort,
  update: updateUpdatedAtFieldSort,
  reset: resetUpdatedAtFieldSort,
} = useRefRef<DynamicField>({
  id: "updated_at",
  name: "sort_by_updated_at",
  type: "sort",
  label: "updated_at",
  value: "",
});

watch(
  () => sessionData.value?.data,
  (v) => {
    data.value = sortData(mutateData(v || []), {
      sort_by_no: noSort.value.value,
      sort_by_ip_address: ipAddressFieldSort.value.value,
      sort_by_user_agent: userAgentFieldSort.value.value,
      sort_by_auth_token_expiry: authTokenExpiryFieldSort.value.value,
      sort_by_refresh_token_expiry: refreshTokenExpiryFieldSort.value.value,
      sort_by_created_at: createdAtFieldSort.value.value,
      sort_by_updated_at: updatedAtFieldSort.value.value,
    });
    originalData.value = mutateData(v || []);
  },
);

function handleResetFieldSorts() {
  resetNoSort();
  resetIpAddressFieldSort();
  resetUserAgentFieldSort();
  resetAuthTokenExpiryFieldSort();
  resetRefreshTokenExpiryFieldSort();
  resetCreatedAtFieldSort();
  resetUpdatedAtFieldSort();
}

function handleFieldFilterChange(e: any) {
  updateIpAddressFieldFilter("value", e.value, e.name);
  updateUserAgentFieldFilter("value", e.value, e.name);
  updateCreatedAtBetweenFieldFilter("value", e.value, e.name);
  updateUpdatedAtBetweenFieldFilter("value", e.value, e.name);
}

function handleGlobalSearchSubmit() {
  updateDataTableFilters("offset", 0);
  updateDataTableFilters("current_page", 1);
  dataTableFilters.value = {
    ...dataTableFilters.value,
  };
}

function handleFieldSortChange(e: any) {
  updateNoSort("value", e.value, e.name);
  updateIpAddressFieldSort("value", e.value, e.name);
  updateUserAgentFieldSort("value", e.value, e.name);
  updateAuthTokenExpiryFieldSort("value", e.value, e.name);
  updateRefreshTokenExpiryFieldSort("value", e.value, e.name);
  updateCreatedAtFieldSort("value", e.value, e.name);
  updateUpdatedAtFieldSort("value", e.value, e.name);
}

function handleFilterSubmit(e: any) {
  const createdAtBetween =
    e.filter_date_time_between_by_created_at &&
    e.filter_date_time_between_by_created_at.length === 2
      ? [
          dayjs
            .utc(e.filter_date_time_between_by_created_at[0])
            .second(0)
            .format(dateStr.dbDatetime),
          dayjs
            .utc(e.filter_date_time_between_by_created_at[1])
            .second(59)
            .format(dateStr.dbDatetime),
        ].join(", ")
      : "";
  const updatedAtBetween =
    e.filter_date_time_between_by_updated_at &&
    e.filter_date_time_between_by_updated_at.length === 2
      ? [
          dayjs
            .utc(e.filter_date_time_between_by_updated_at[0])
            .second(0)
            .format(dateStr.dbDatetime),
          dayjs
            .utc(e.filter_date_time_between_by_updated_at[1])
            .second(59)
            .format(dateStr.dbDatetime),
        ].join(", ")
      : "";

  const dataTableFiltersCurrent = {
    ...dataTableFilters.value,
    ...e,
    ...(createdAtBetween && {
      filter_date_time_between_by_created_at: createdAtBetween,
    }),
    ...(updatedAtBetween && {
      filter_date_time_between_by_updated_at: updatedAtBetween,
    }),
  };

  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("current_page", 1);

  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    ...dataTableFiltersCurrent,
  }) as any;
}

function handleSortSubmit(e: any) {
  data.value = sortData(originalData.value, e);
}

function handleResetFilters(e: any) {
  handleResetFieldFilters();
  handleResetFieldSorts();
  resetDataTableFilters();
}

function handlePageSelectionChange(e: any) {
  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("current_page", 1);

  if (e === parseInt(totalCountSessions.value)) {
    updateDataTableFilters("limit", parseInt(totalCountSessions.value));
  }

  updateDataTableFilters(
    "limit",
    e === parseInt(totalCountSessions.value) ? parseInt(totalCountSessions.value) : e,
  );

  dataTableFilters.value = {
    ...dataTableFilters.value,
  };
}

function handlePaginationChange(e: any) {
  updateDataTableFilters("current_page", e);
  updateDataTableFilters("offset", (e - 1) * (dataTableFilters.value.limit || 0));
  dataTableFilters.value = {
    ...dataTableFilters.value,
  };
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const {
  value: nameField,
  reset: resetNameField,
  update: updateNameField,
} = useRefRef<DynamicField>({
  name: "name",
  type: "string",
  label: "ຊື່",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ຊື່",
    class: "h-[40]",
  },
});

const {
  value: descriptionField,
  update: updateDescriptionField,
  reset: resetDescriptionField,
} = useRefRef<DynamicField>({
  name: "description",
  type: "textarea",
  label: "ລາຍລະອຽດ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ລາຍລະອຽດ",
    class: "h-[100px]",
  },
});

const idActiveUpdated = ref();

function handleFormFieldsChange(e: any) {
  if (e.isNull === undefined) {
    updateNameField("value", e.value, e.name);
    updateDescriptionField("value", e.value, e.name);
  } else {
    updateDescriptionField("isNull", e.isNull, e.name);
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.created, "success");
        isCreatedDialogOpen.value = false;
        const dataTableFiltersCurrent = dataTableFilters.value;
        updateDataTableFilters("offset", undefined);
        updateDataTableFilters("current_page", 1);
        dataTableFilters.value = {
          ...dataTableFiltersCurrent,
        };
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isCreating.value = true;
    const res = await $ppFetch<Response<any>>(apiPath.session.createOne, {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "POST",
      body: {
        name: e.name,
        description: e.description || undefined,
      },
    });
    handleResponse(res);
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {}

function handleFormOnHidden(e: any) {
  resetNameField();
  resetDescriptionField();
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.updated, "success");
        isUpdatedDialogOpen.value = false;

        dataTableFilters.value = {
          ...dataTableFilters.value,
        };
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isUpdating.value = true;
    const res = await $ppFetch<Response<any>>(
      apiPath.session.updateOne + "/" + idActiveUpdated.value,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "PUT",
        body: {
          name: e.name,
          description: e.description || undefined,
          clear_description: descriptionField.value.isNull || undefined,
        },
      },
    );
    handleResponse(res);
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  idActiveUpdated.value = data.value[e]?.id || "";
  updateDescriptionField("canBeNull", true);
}

async function handleDeleteOne(index: number) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.deleted, "success");
        updateDataTableFilters("offset", undefined);
        updateDataTableFilters("current_page", 1);
        dataTableFilters.value = {
          ...dataTableFilters.value,
        };
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    const res = await $ppFetch<Response<any>>(
      apiPath.session.delete + "?id=" + data.value[index]?.id,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "DELETE",
      },
    );
    handleResponse(res);
  } finally {
  }
}

async function handleDeleteAll(indexes: number[]) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.deleted, "success");
        updateDataTableFilters("offset", undefined);
        updateDataTableFilters("current_page", 1);
        dataTableFilters.value = {
          ...dataTableFilters.value,
        };
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
    const res = await $ppFetch<Response<any>>(
      apiPath.session.delete +
        qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "DELETE",
      },
    );
    handleResponse(res);
  } finally {
  }
}

async function handleDeleteOneForever(index: number) {}

async function handleDeleteAllForever(indexes: number[]) {}

function handleExportXlsxTableData() {
  exportTableToExcelFromJson(data.value);
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "sessions", url: "/management/sessions" },
  ]),
);
</script>

<template>
  <PreLoad>
    <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
    <template v-else>
      <div class="management-breadcrumb mb-4">
        <Breadcrumb :breadcrumbList />
      </div>
      <DataTable
        disabled-updating
        disabled-creating
        sort-mode="attached"
        create-form-title="ເພີ່ມຂໍ້ມູນ"
        update-form-title="ອັບເດດຂໍ້ມູນ"
        id="session-management"
        :rows="data"
        :rowStatus
        :columns="sessionColumns"
        :totalCount="totalCountSessions"
        v-model:globalSearch="dataTableFilters.filter_global"
        @globalSearchSubmit="handleGlobalSearchSubmit"
        :fieldsFilter="[
          ipAddressFieldFilter,
          userAgentFieldFilter,
          createdAtBetweenFieldFilter,
          updatedAtBetweenFieldFilter,
        ]"
        :fieldsSort="[
          noSort,
          ipAddressFieldSort,
          userAgentFieldSort,
          authTokenExpiryFieldSort,
          refreshTokenExpiryFieldSort,
          createdAtFieldSort,
          updatedAtFieldSort,
        ]"
        :numberOfRowPerPage="dataTableFilters.limit"
        :currentPage="dataTableFilters.current_page"
        v-model:isCreatedDialogOpen="isCreatedDialogOpen"
        v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
        :createdFormFields="[nameField, descriptionField]"
        :updatedFormFields="[nameField, descriptionField]"
        :createdFormSchema="createdSessionSchema"
        :updatedFormSchema="updatedSessionSchema"
        @exportXlsxTableData="handleExportXlsxTableData"
        @createdFormOnUpdatingData="handleCreatedFormOnUpdatingData"
        @createdFormFieldsChange="handleFormFieldsChange"
        @createdFormFieldsSubmit="handleCreatedFormFieldsSubmit"
        @createdFormOnHidden="handleFormOnHidden"
        @updatedFormFieldsChange="handleFormFieldsChange"
        @updatedFormFieldsSubmit="handleUpdatedFormFieldsSubmit"
        @updatedFormOnHidden="handleFormOnHidden"
        @updatedFormOnUpdatingData="handleUpdatedFormOnUpdatingData"
        @deleteAll="handleDeleteAll"
        @deleteOne="handleDeleteOne"
        @deleteAllForever="handleDeleteAllForever"
        @deleteOneForever="handleDeleteOneForever"
        @pageSelectionChange="handlePageSelectionChange"
        @paginationChange="handlePaginationChange"
        @fieldFilterChange="handleFieldFilterChange"
        @resetFilters="handleResetFilters"
        @filterSubmit="handleFilterSubmit"
        @fieldSortChange="handleFieldSortChange"
        @sortSubmit="handleSortSubmit"
        :disabled-deleting-forever="true"
        :is-creating
        :is-updating
      >
        <template #childTable="{ index }">
          <SessionUserDataTable
            :rows="data[index]?.user?.id ? [data[index]?.user] : []"
            :rowStatus="data[index]?.user?.id ? 'found' : 'not found'"
          />
        </template>
      </DataTable>
    </template>
  </PreLoad>
</template>
