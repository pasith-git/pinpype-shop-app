<script setup lang="tsx">
import Null from "@/components/feature/Null.vue";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import { RoleSystem } from "@/interfaces/models/role.model";
import { useToast } from "@/lib/toast/useToast";
import type { DynamicField } from "@/types/field";
import { dynamicMultiSort } from "@/utils/array";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { createColumnHelper } from "@tanstack/vue-table";
import { storeToRefs } from "pinia";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import type PartnerMappedColumn from "~/interfaces/models/partnerMappedColumn.model";
import {
  createPartnerMappedColumnSchema,
  updatePartnerMappedColumnSchema,
} from "~/schemas/partnerMappedColumn.schema";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { generateBreadcrumb } from "~/utils/feature";
import { hasAtLeastOnePermissionOrRole } from "~/utils/permission";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import NoPermissionAllowed from "../../components/NoPermissionAllowed.vue";

const screenWidth = window.innerWidth;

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

const dataTableFilters = useRefRef({
  offset: undefined as undefined | number,
  name: "data-filters",
  limit: 10,
  current_page: 1,
  filter_global: undefined as undefined | string,
});

const rowStatus = ref<RowStatus>("idle");

const totalCountPartnerMappedColumns = ref("");
const numberOfRowPerPage = ref(10);
const {
  data: partnerMappedColumnData,
  status,
  refresh: roleRefresh,
} = useAsyncData(`data:${dataTableFilters.value.value}`, () =>
  $ppFetch<Response<PartnerMappedColumn[]>>(apiPath.partnerMappedColumn.getAll, {
    query: dataTableFilters.value.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      isRoleAllowed.value = true;
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountPartnerMappedColumns.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountPartnerMappedColumns.value) {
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
      roleRefresh();
    },
  }),
);

watch(dataTableFilters.value, () => {
  roleRefresh();
});

function sortData(v: any[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "partner_name", order: sorts?.["sort_by_partner_name"] },
    { key: "column_name", order: sorts?.["sort_by_column_name"] },
    { key: "mapped_column_name", order: sorts?.["sort_by_mapped_column_name"] },
    { key: "column_format_value", order: sorts?.["sort_by_column_format_value"] },
    { key: "column_format_type", order: sorts?.["sort_by_column_format_type"] },
  ]);
}

function mutateData(v: any[]) {
  return v.map((value, index) => ({
    no: dataTableFilters.value.value.limit
      ? index +
        1 +
        (dataTableFilters.value.value.current_page - 1) * dataTableFilters.value.value.limit
      : index + 1,
    readable_created_at: dayjs(value.created_at).format(dateStr.dateTime),
    readable_updated_at: dayjs(value.updated_at).format(dateStr.dateTime),
    can_delete_row: true,
    ...value,
  }));
}

const data = ref<PartnerMappedColumn[]>([]);
const originalData = ref<PartnerMappedColumn[]>([]);

const columnHelper = createColumnHelper<PartnerMappedColumn>();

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

const mainColumns = [
  columnHelper.accessor("no", {
    enableResizing: false,
    id: "no",
    cell: (info) => info.getValue(),
    header: () => "ລຳດັບ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("partner_name", {
    id: "partner_name",
    cell: (info) => info.getValue(),
    header: "ຊື່ບໍລິສັດ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.13,
  }),
  columnHelper.accessor("column_name", {
    id: "column_name",
    cell: (info) => info.getValue() || h(Null),
    header: "ຊື່ຄໍລັມທີ່ແມັບ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.13,
  }),
  columnHelper.accessor("mapped_column_name", {
    id: "mapped_column_name",
    cell: (info) => info.getValue() || h(Null),
    header: "ຊື່ຄໍລັມທີ່ແມັບຫາໃນຖານຂໍ້ມູນ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.13,
  }),
  columnHelper.accessor("column_format_type", {
    id: "column_format_type",
    cell: (info) => info.getValue() || h(Null),
    header: "ປະເພດການແມັບ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.13,
  }),
  columnHelper.accessor("column_format_value", {
    id: "column_format_value",
    cell: (info) => info.getValue() || h(Null),
    header: "ຮູບແບບການແມັບ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.13,
  }),
];

const partnerMappedColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  partnerMappedColumns.value = [
    ...(rowStatus.value === "found" ? [selectColumn] : []),
    ...mainColumns,
  ];
});

const partnerFieldFilter = useRefRef<DynamicField>({
  name: "filter_like_by_partner_name",
  type: "string",
  label: "ຊື່ບໍລິສັດ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ຊື່ບໍລິສັດ",
    class: "h-[40]",
  },
});

function handleResetFieldFilters() {
  partnerFieldFilter.reset();
}

const noFieldSort = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "no",
  value: "",
});

const partnerNameFieldSort = useRefRef<DynamicField>({
  id: "partner_name",
  name: "sort_by_partner_name",
  type: "sort",
  label: "partner name",
  value: "",
});

const columnNameFieldSort = useRefRef<DynamicField>({
  id: "column_name",
  name: "sort_by_column_name",
  type: "sort",
  label: "column name",
  value: "",
});

const mappedColumnNameFieldSort = useRefRef<DynamicField>({
  id: "mapped_column_name",
  name: "sort_by_mapped_column_name",
  type: "sort",
  label: "mapped column name",
  value: "",
});

const columnFormatValueFieldSort = useRefRef<DynamicField>({
  id: "column_format_value",
  name: "sort_by_column_format_value",
  type: "sort",
  label: "column format value",
  value: "",
});

const columnFormatTypeFieldSort = useRefRef<DynamicField>({
  id: "column_format_type",
  name: "sort_by_column_format_type",
  type: "sort",
  label: "column format type",
  value: "",
});

watch(
  () => partnerMappedColumnData.value?.data,
  (v) => {
    data.value = sortData(mutateData(v || []), {
      sort_by_no: noFieldSort.value.value.value,
      sort_by_partner_name: partnerNameFieldSort.value.value.value,
      sort_by_column_name: columnNameFieldSort.value.value.value,
      sort_by_mapped_column_name: mappedColumnNameFieldSort.value.value.value,
      sort_by_column_format_value: columnFormatValueFieldSort.value.value.value,
      sort_by_column_format_type: columnFormatTypeFieldSort.value.value.value,
    });
    originalData.value = mutateData(v || []);
  },
);

function handleResetFieldSorts() {
  noFieldSort.reset();
  partnerNameFieldSort.reset();
  columnNameFieldSort.reset();
  mappedColumnNameFieldSort.reset();
  columnFormatValueFieldSort.reset();
  columnFormatTypeFieldSort.reset();
}

function handleFieldFilterChange(e: any) {
  partnerFieldFilter.update("value", e.value, e.name);
}

function handleGlobalSearchSubmit() {
  dataTableFilters.update("offset", 0);
  dataTableFilters.update("current_page", 1);
  dataTableFilters.value.value = {
    ...dataTableFilters.value.value,
  };
}

function handleFieldSortChange(e: any) {
  noFieldSort.update("value", e.value, e.name);
  partnerNameFieldSort.update("value", e.value, e.name);
  columnNameFieldSort.update("value", e.value, e.name);
  mappedColumnNameFieldSort.update("value", e.value, e.name);
  columnFormatValueFieldSort.update("value", e.value, e.name);
  columnFormatTypeFieldSort.update("value", e.value, e.name);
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
    ...dataTableFilters.value.value,
    ...e,
    ...(createdAtBetween && {
      filter_date_time_between_by_created_at: createdAtBetween,
    }),
    ...(updatedAtBetween && {
      filter_date_time_between_by_updated_at: updatedAtBetween,
    }),
  };

  dataTableFilters.update("offset", undefined);
  dataTableFilters.update("current_page", 1);

  dataTableFilters.value.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value.value,
    ...dataTableFiltersCurrent,
  }) as any;
}

function handleSortSubmit(e: any) {
  data.value = sortData(originalData.value, e);
}

function handleResetFilters(e: any) {
  handleResetFieldFilters();
  handleResetFieldSorts();
  dataTableFilters.reset();
}

function handlePageSelectionChange(e: any) {
  dataTableFilters.update("offset", undefined);
  dataTableFilters.update("current_page", 1);

  if (e === parseInt(totalCountPartnerMappedColumns.value)) {
    dataTableFilters.update("limit", parseInt(totalCountPartnerMappedColumns.value));
  }

  dataTableFilters.update(
    "limit",
    e === parseInt(totalCountPartnerMappedColumns.value)
      ? parseInt(totalCountPartnerMappedColumns.value)
      : e,
  );

  dataTableFilters.value.value = {
    ...dataTableFilters.value.value,
  };
}

function handlePaginationChange(e: any) {
  dataTableFilters.update("current_page", e);
  dataTableFilters.update("offset", (e - 1) * (dataTableFilters.value.value.limit || 0));
  dataTableFilters.value.value = {
    ...dataTableFilters.value.value,
  };
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const partnerNameField = useRefRef<DynamicField>({
  name: "partner_name",
  type: "string",
  label: "ຊື່ບໍລິສັດ",
  value: "",

  inputAttributes: {
    placeholder: "ຊື່ບໍລິສັດ",
    class: "h-[40px]",
  },
});

const columnNameField = useRefRef<DynamicField>({
  name: "column_name",
  type: "string",
  label: "ຊື່ຄໍລັມທີ່ແມັບ",
  value: "",
  inputAttributes: {
    placeholder: "ຊື່ຄໍລັມທີ່ແມັບ",
    class: "h-[40px]",
  },
});

const mappedColumnNameField = useRefRef<DynamicField>({
  name: "mapped_column_name",
  type: "string",
  label: "ຊື່ຄໍລັມທີ່ແມັບຫາໃນຖານຂໍ້ມູນ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ຊື່ຄໍລັມທີ່ແມັບຫາໃນຖານຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const columnFormatValueField = useRefRef<DynamicField>({
  name: "column_format_value",
  type: "string",
  label: "ຮູບແບບການແມັບ",
  value: "",
  inputAttributes: {
    placeholder: "ຮູບແບບການແມັບ",
  },
});

const columnFormatTypeField = useRefRef<DynamicField>({
  name: "column_format_type",
  type: "string",
  label: "ປະເພດການແມັບ",
  value: "",
  inputAttributes: {
    placeholder: "ປະເພດການແມັບ",
  },
});

const idActiveUpdated = ref();

function handleFormFieldsChange(e: any) {
  if (e.isNull === undefined) {
    partnerNameField.update("value", e.value, e.name);
    columnNameField.update("value", e.value, e.name);
    mappedColumnNameField.update("value", e.value, e.name);
    columnFormatValueField.update("value", e.value, e.name);
    columnFormatTypeField.update("value", e.value, e.name);
  } else {
    columnFormatValueField.update("isNull", e.isNull, e.name);
    columnFormatTypeField.update("isNull", e.isNull, e.name);
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.created, "success");
        isCreatedDialogOpen.value = false;
        const dataTableFiltersCurrent = dataTableFilters.value.value;
        dataTableFilters.update("offset", undefined);
        dataTableFilters.update("current_page", 1);
        dataTableFilters.value.value = {
          ...dataTableFiltersCurrent,
        };
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    isCreating.value = true;
    const res = await $ppFetch<Response<any>>(apiPath.partnerMappedColumn.createOne, {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "POST",
      body: {
        partner_name: e.partner_name,
        column_name: e.column_name,
        mapped_column_name: e.mapped_column_name,
        column_format_value: e.column_format_value || undefined,
        column_format_type: e.column_format_type || undefined,
      },
    });

    handleResponse(res);
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {}

function handleFormOnHidden(e: any) {
  partnerNameField.reset();
  columnNameField.reset();
  mappedColumnNameField.reset();
  columnFormatValueField.reset();
  columnFormatTypeField.reset();
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.updated, "success");
        isUpdatedDialogOpen.value = false;

        dataTableFilters.value.value = {
          ...dataTableFilters.value.value,
        };
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isUpdating.value = true;
    const res = await $ppFetch<Response<any>>(
      apiPath.partnerMappedColumn.updateOne + "/" + idActiveUpdated.value,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "PUT",
        body: {
          partner_name: e.partner_name,
          column_name: e.column_name,
          mapped_column_name: e.mapped_column_name,
          column_format_value: e.column_format_value || undefined,
          column_format_type: e.column_format_type || undefined,
          clear_column_format_value: columnFormatValueField.value.value.isNull || undefined,
          clear_column_format_type: columnFormatTypeField.value.value.isNull || undefined,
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
  partnerNameField.update("value", data.value[e]?.partner_name || "");
  columnNameField.update("value", data.value[e]?.column_name || "");
  mappedColumnNameField.update("value", data.value[e]?.mapped_column_name || "");
  columnFormatTypeField.update("value", data.value[e]?.column_format_type || "");
  columnFormatTypeField.update("canBeNull", true);
  columnFormatTypeField.update("isNull", false);
  columnFormatValueField.update("value", data.value[e]?.column_format_value || "");
  columnFormatValueField.update("canBeNull", true);
  columnFormatValueField.update("isNull", false);
}

async function handleDeleteOne(index: number) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.deleted, "success");
        dataTableFilters.update("offset", undefined);
        dataTableFilters.update("current_page", 1);
        dataTableFilters.value.value = {
          ...dataTableFilters.value.value,
        };
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    const res = await $ppFetch<Response<any>>(
      apiPath.partnerMappedColumn.delete + "?id=" + data.value[index]?.id,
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
        dataTableFilters.update("offset", undefined);
        dataTableFilters.update("current_page", 1);
        dataTableFilters.value.value = {
          ...dataTableFilters.value.value,
        };
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
    const res = await $ppFetch<Response<any>>(
      apiPath.partnerMappedColumn.delete +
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
    { name: "ແມັບໄຟລ໌", url: "/management/map-files" },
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
        sort-mode="attached"
        create-form-title="ເພີ່ມຂໍ້ມູນ"
        update-form-title="ອັບເດດຂໍ້ມູນ"
        id="role-management"
        :rows="data"
        :rowStatus
        :columns="partnerMappedColumns"
        :totalCount="totalCountPartnerMappedColumns"
        v-model:globalSearch="dataTableFilters.value.value.filter_global"
        @globalSearchSubmit="handleGlobalSearchSubmit"
        :fieldsFilter="[partnerFieldFilter.value.value]"
        :fieldsSort="[
          noFieldSort.value.value,
          partnerNameFieldSort.value.value,
          columnNameFieldSort.value.value,
          mappedColumnNameFieldSort.value.value,
          columnFormatTypeFieldSort.value.value,
          columnFormatValueFieldSort.value.value,
        ]"
        :numberOfRowPerPage="dataTableFilters.value.value.limit"
        :currentPage="dataTableFilters.value.value.current_page"
        v-model:isCreatedDialogOpen="isCreatedDialogOpen"
        v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
        :createdFormFields="[
          partnerNameField.value.value,
          columnNameField.value.value,
          mappedColumnNameField.value.value,
          columnFormatTypeField.value.value,
          columnFormatValueField.value.value,
        ]"
        :updatedFormFields="[
          partnerNameField.value.value,
          columnNameField.value.value,
          mappedColumnNameField.value.value,
          columnFormatTypeField.value.value,
          columnFormatValueField.value.value,
        ]"
        :createdFormSchema="createPartnerMappedColumnSchema"
        :updatedFormSchema="updatePartnerMappedColumnSchema"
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
      />
    </template>
  </PreLoad>
</template>
