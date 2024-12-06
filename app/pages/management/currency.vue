<script setup lang="tsx">
import Null from "@/components/feature/Null.vue";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Currency from "@/interfaces/models/currency.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createdCurrencySchema, updatedCurrencySchema } from "@/schemas/currency.schema";
import type DataTableFilter from "@/types/dataTableFilter";
import type { DynamicField } from "@/types/field";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import { RoleSystem } from "~/interfaces/models/role.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import _ from "lodash";

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountCurrencies = ref("");
const numberOfRowPerPage = ref(10);
const {
  data: currencyData,
  status,
  refresh: currencyRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Currency[]>>(apiPath.currency.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountCurrencies.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountCurrencies.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError() {
      rowStatus.value = "not found";
    },
    onRefresh() {
      currencyRefresh();
    },
  }),
);

watch(dataTableFilters, () => {
  currencyRefresh();
});

onUnmounted(() => {
  rowStatus.value = "idle";
});

const currentPage = ref(1);

const data = computed(() => {
  const result = (currencyData.value?.data || []).map((value, index) => ({
    no: dataTableFilters.value.limit
      ? (index + 1 + (currentPage.value - 1) * dataTableFilters.value.limit).toString()
      : (index + 1).toString(),
    readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
    readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
    ...value,
  }));
  return result;
});

const columnHelper = createColumnHelper<Currency>();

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
    id: "no",
    enableResizing: false,
    cell: (info) => info.getValue(),
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("name", {
    id: "name",
    cell: (info) => info.getValue(),
    header: "Name",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("code", {
    id: "code",
    cell: (info) => info.getValue(),
    header: "Code",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("symbol", {
    id: "Symbol",
    cell: (info) => info.getValue() || h(Null),
    header: "Symbol",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("readable_created_at", {
    id: "readable_created_at",
    cell: (info) => info.getValue(),
    header: "Created at",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("readable_updated_at", {
    id: "readable_updated_at",
    cell: (info) => info.getValue(),
    header: "Updated at",
    footer: (props) => props.column.id,
  }),
];

const currencyColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  currencyColumns.value = [...(rowStatus.value === "found" ? [selectColumn] : []), ...mainColumns];
});

const nameFieldFilter = ref<DynamicField>({
  name: "filter_like_by_name",
  type: "string",
  label: "Name",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const codeFieldFilter = ref<DynamicField>({
  name: "filter_like_by_code",
  type: "string",
  label: "Code",
  value: "",
  inputAttributes: {
    placeholder: "Code",
    class: "h-[40px]",
  },
});

const symbolFieldFilter = ref<DynamicField>({
  name: "filter_like_by_symbol",
  type: "string",
  label: "Symbol",
  value: "",
  inputAttributes: {
    placeholder: "Symbol",
    class: "h-[40px]",
  },
});

const createdAtBetweenFieldFilter = ref<DynamicField>({
  name: "filter_date_time_between_by_created_at",
  type: "date",
  label: "Created at",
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

const updatedAtBetweenFieldFilter = ref<DynamicField>({
  name: "filter_date_time_between_by_updated_at",
  type: "date",
  label: "Updated at",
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

const nameFieldSort = ref<DynamicField>({
  name: "sort_by_name",
  type: "sort",
  label: "Name",
  value: "",
});

const codeFieldSort = ref<DynamicField>({
  name: "sort_by_code",
  type: "sort",
  label: "Code",
  value: "",
});

const symbolFieldSort = ref<DynamicField>({
  name: "sort_by_symbol",
  type: "sort",
  label: "Capital",
  value: "",
});

const createdAtFieldSort = ref<DynamicField>({
  name: "sort_by_created_at",
  type: "sort",
  label: "created_at",
  value: "",
});

const updatedAtFieldSort = ref<DynamicField>({
  name: "sort_by_updated_at",
  type: "sort",
  label: "updated_at",
  value: "",
});

function handleFieldFilterChange(e: any) {
  switch (e.name) {
    case "filter_like_by_name":
      {
        nameFieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_code":
      {
        codeFieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_symbol":
      {
        symbolFieldFilter.value.value = e.value;
      }
      break;
    case "filter_date_time_between_by_created_at":
      {
        createdAtBetweenFieldFilter.value.value = e.value;
      }
      break;
    case "filter_date_time_between_by_updated_at":
      {
        updatedAtBetweenFieldFilter.value.value = e.value;
      }
      break;
  }
}

function handleGlobalSearchSubmit() {
  const dataTableFiltersCurrent = {
    ...dataTableFilters.value,
    filter_global: globalSearch.value,
  } as any;

  if (currentPage.value > 1) {
    delete dataTableFiltersCurrent["offset"];
    currentPage.value = 1;
  }

  dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent);
}

function handleFieldSortChange(e: any) {
  switch (e.name) {
    case "sort_by_name":
      {
        nameFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_code":
      {
        codeFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_symbol":
      {
        symbolFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_created_at":
      {
        createdAtFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_updated_at":
      {
        updatedAtFieldSort.value.value = e.value;
      }
      break;
  }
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

  if (currentPage.value > 1) {
    delete dataTableFiltersCurrent["offset"];
    currentPage.value = 1;
  }

  dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent) as any;
}

function handleSortSubmit(e: any) {
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    ...e,
  }) as any;
}

function handleResetFilters(e: any) {
  nameFieldFilter.value.value = "";
  codeFieldFilter.value.value = "";
  symbolFieldFilter.value.value = "";
  createdAtBetweenFieldFilter.value.value = "";
  updatedAtBetweenFieldFilter.value.value = "";

  codeFieldSort.value.value = "";
  symbolFieldSort.value.value = "";
  createdAtFieldSort.value.value = "";
  updatedAtFieldSort.value.value = "";

  globalSearch.value = "";

  dataTableFilters.value = {
    limit: 10,
  };
}

function handlePageSelectionChange(e: any) {
  const dataTableFiltersCurrent = {
    ...dataTableFilters.value,
    limit: e,
  } as any;

  if (currentPage.value > 1) {
    delete dataTableFiltersCurrent["offset"];
    currentPage.value = 1;
  }

  if (e === "ALL") {
    delete dataTableFiltersCurrent["limit"];
  }

  numberOfRowPerPage.value = e === "ALL" ? parseInt(totalCountCurrencies.value) : e;
  dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent);
}
function handlePaginationChange(e: any) {
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    offset: (e - 1) * numberOfRowPerPage.value,
  }) as any;
  currentPage.value = e;
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const nameCreatedField = ref<DynamicField>({
  name: "name",
  type: "string",
  label: "Name",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const codeCreatedField = ref<DynamicField>({
  name: "code",
  type: "string",
  label: "Code",
  value: "",
  inputAttributes: {
    placeholder: "Code",
    class: "h-[40px]",
  },
});

const symbolCreatedField = ref<DynamicField>({
  name: "symbol",
  type: "string",
  label: "Symbol",
  value: "",
  inputAttributes: {
    placeholder: "Symbol",
    class: "h-[40px]",
  },
});

const idActiveUpdated = ref();

const nameUpdatedField = ref<DynamicField>({
  name: "name",
  type: "string",
  label: "Name",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const codeUpdatedField = ref<DynamicField>({
  name: "code",
  type: "string",
  label: "Code",
  value: "",
  inputAttributes: {
    placeholder: "Code",
    class: "h-[40px]",
  },
});

const symbolUpdatedField = ref<DynamicField>({
  name: "symbol",
  type: "string",
  label: "Symbol",
  value: "",
  isNull: false,
  canBeNull: true,
  inputAttributes: {
    placeholder: "Symbol",
    class: "h-[40px]",
  },
});

function handleCreatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "name":
      {
        nameCreatedField.value.value = e.value;
      }
      break;
    case "code":
      {
        codeCreatedField.value.value = e.value;
      }
      break;
    case "symbol":
      {
        symbolCreatedField.value.value = e.value;
      }
      break;
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  isCreating.value = true;
  try {
    const resCreated = await $ppFetch<Response<any>>(apiPath.currency.createOne, {
      ignoreResponseError: true,
      method: "post",
      body: {
        name: e.name,
        code: e.code,
        symbol: e.symbol,
      },
    });

    if (!resCreated.errors) {
      addToast(message.created, "success");
      isCreatedDialogOpen.value = false;
      const dataTableFiltersCurrent = dataTableFilters.value;
      if (currentPage.value > 1) {
        delete dataTableFiltersCurrent["offset"];
      }
      dataTableFilters.value = {
        ...dataTableFiltersCurrent,
      };
    } else {
      addToast(JSON.stringify(resCreated.errors), "error");
    }
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnHidden(e: any) {
  nameCreatedField.value.value = "";
  codeCreatedField.value.value = "";
  symbolCreatedField.value.value = "";
}

function handleUpdatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "name":
      {
        nameUpdatedField.value.value = e.value;
      }
      break;
    case "code":
      {
        codeUpdatedField.value.value = e.value;
      }
      break;
    case "symbol":
      {
        symbolUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          symbolUpdatedField.value.value = e.value;
        }
      }
      break;
  }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  isUpdating.value = true;
  try {
    const resUpdated = await $ppFetch<Response<any>>(
      apiPath.currency.updateOne + "/" + idActiveUpdated.value,
      {
        ignoreResponseError: true,
        method: "PUT",
        body: {
          name: e.name,
          code: e.code,
          ...(symbolUpdatedField.value.isNull
            ? {
                clear_symbol: true,
              }
            : {
                ...(e.symbol && {
                  symbol: e.symbol,
                }),
              }),
        },
      },
    );

    if (!resUpdated.errors) {
      addToast(message.updated, "success");
      isUpdatedDialogOpen.value = false;

      dataTableFilters.value = {
        ...dataTableFilters.value,
      };
    } else {
      addToast(JSON.stringify(resUpdated.errors), "error");
    }
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  idActiveUpdated.value = data.value[e]?.id || "";
  nameUpdatedField.value.value = data.value[e]?.name || "";
  codeUpdatedField.value.value = data.value[e]?.code || "";
  symbolUpdatedField.value.value = data.value[e]?.symbol || "";
}

function handleUpdatedFormOnHidden(e: any) {
  idActiveUpdated.value = "";
  nameUpdatedField.value.value = "";
  codeUpdatedField.value.value = "";
  symbolUpdatedField.value.value = "";
}

async function handleDeleteOne(index: number) {
  const res = await $ppFetch<Response<any>>(
    apiPath.currency.delete + "?id=" + data.value[index]?.id,
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deleted, "success");
    const dataTableFiltersCurrent = dataTableFilters.value;
    if (currentPage.value > 1) {
      delete dataTableFiltersCurrent["offset"];
    }
    dataTableFilters.value = {
      ...dataTableFiltersCurrent,
    };

    dataTableFilters.value = {
      ...dataTableFilters.value,
    };
  } else {
    addToast(JSON.stringify(res.errors), "error");
  }
}

async function handleDeleteAll(indexes: number[]) {
  const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
  const res = await $ppFetch<Response<any>>(
    apiPath.currency.delete +
      qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deleted, "success");
    const dataTableFiltersCurrent = dataTableFilters.value;
    if (currentPage.value > 1) {
      delete dataTableFiltersCurrent["offset"];
    }
    dataTableFilters.value = {
      ...dataTableFiltersCurrent,
    };

    dataTableFilters.value = {
      ...dataTableFilters.value,
    };
  } else {
    addToast(JSON.stringify(res.errors), "error");
  }
}

async function handleDeleteOneForever(index: number) {
  const res = await $ppFetch<Response<any>>(
    apiPath.currency.delete + "/forever?id=" + data.value[index]?.id,
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deleted, "success");
    const dataTableFiltersCurrent = dataTableFilters.value;
    if (currentPage.value > 1) {
      delete dataTableFiltersCurrent["offset"];
    }
    dataTableFilters.value = {
      ...dataTableFiltersCurrent,
    };

    dataTableFilters.value = {
      ...dataTableFilters.value,
    };
  } else {
    addToast(JSON.stringify(res.errors), "error");
  }
}

async function handleDeleteAllForever(indexes: number[]) {
  const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
  const res = await $ppFetch<Response<any>>(
    apiPath.currency.delete +
      "/forever" +
      qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deleted, "success");
    const dataTableFiltersCurrent = dataTableFilters.value;
    if (currentPage.value > 1) {
      delete dataTableFiltersCurrent["offset"];
    }
    dataTableFilters.value = {
      ...dataTableFiltersCurrent,
    };

    dataTableFilters.value = {
      ...dataTableFilters.value,
    };
  } else {
    addToast(JSON.stringify(res.errors), "error");
  }
}

function handleExportXlsxTableData() {
  exportTableToExcelFromJson(data.value);
}

const isRoleAllowed = computed(() =>
  hasAtLeastOnePermissionOrRole(
    [RoleSystem.SUPERADMIN],
    preAuth.activeUser.value?.role_names || [],
  ),
);

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "currencies", url: "/management/currencies" },
  ]),
);
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <DataTable
      create-form-title="Create currency"
      update-form-title="Update currency"
      :rows="data"
      :rowStatus
      :columns="currencyColumns"
      :totalCount="totalCountCurrencies"
      v-model:globalSearch="globalSearch"
      @globalSearchSubmit="handleGlobalSearchSubmit"
      :fieldsFilter="[
        nameFieldFilter,
        codeFieldFilter,
        symbolFieldFilter,
        createdAtBetweenFieldFilter,
        updatedAtBetweenFieldFilter,
      ]"
      :fieldsSort="[
        nameFieldSort,
        codeFieldSort,
        symbolFieldSort,
        createdAtFieldSort,
        updatedAtFieldSort,
      ]"
      :numberOfRowPerPage
      :currentPage
      v-model:isCreatedDialogOpen="isCreatedDialogOpen"
      v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
      :createdFormFields="[nameCreatedField, codeCreatedField, symbolCreatedField]"
      :updatedFormFields="[nameUpdatedField, codeUpdatedField, symbolUpdatedField]"
      :createdFormSchema="createdCurrencySchema"
      :updatedFormSchema="updatedCurrencySchema"
      @exportXlsxTableData="handleExportXlsxTableData"
      @createdFormFieldsChange="handleCreatedFormFieldsChange"
      @createdFormFieldsSubmit="handleCreatedFormFieldsSubmit"
      @createdFormOnHidden="handleCreatedFormOnHidden"
      @updatedFormFieldsChange="handleUpdatedFormFieldsChange"
      @updatedFormFieldsSubmit="handleUpdatedFormFieldsSubmit"
      @updatedFormOnHidden="handleUpdatedFormOnHidden"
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
      :disabled-deleting-forever="!isRoleAllowed"
      :is-creating
      :is-updating
    />
  </PreLoad>
</template>
