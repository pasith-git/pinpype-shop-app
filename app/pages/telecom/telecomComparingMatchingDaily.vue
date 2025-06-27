<script setup lang="tsx">
import { fetchPaginatedData, formatNumber } from "#imports";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import type Telecom from "@/interfaces/models/telecom.model";
import { telecomPendingProviders, type PendingTelecom } from "@/interfaces/models/telecom.model";
import { useToast } from "@/lib/toast/useToast";
import { createdMenuSchema, updatedMenuSchema } from "@/schemas/menu.schema";
import type { DynamicField } from "@/types/field";
import { createColumnHelper, type ColumnDef } from "@tanstack/vue-table";
import _ from "lodash";
import { storeToRefs } from "pinia";
import Badge from "primevue/badge";
import Checkbox from "primevue/checkbox";
import { h } from "vue";
import Null from "~/components/feature/Null.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { dateStr } from "~/constants/feature.constant";
import message from "~/constants/message.constant";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { dynamicMultiSort } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import { checkUnmatchedCell } from "~/utils/feature";
import ConfirmPopper from "~/components/features/ConfirmPopper.vue";

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = ref(true);

const props = defineProps<{ data: Telecom[] }>();

const propData = toRef(props, "data");

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableRef = ref<any>(null);

const rowSelection = computed(() =>
  Object.keys(dataTableRef.value?.rowSelection || {}).map((v) => parseInt(v)),
);

const isCreating = ref(false);
const isUpdating = ref(false);
const isMarkingAsSuccess = ref(false);
const isMarkingAsFailed = ref(false);

const {
  value: dataTableFilters,
  update: updateDataTableFilters,
  nonUndefinedValue: nonUndefinedDataTableFilters,
  reset: resetDataTableFilters,
} = useRefRef({
  name: "data_table_filters",
  limit: 10,
  filter_global: undefined as undefined | string,
  current_page: 1,
  offset: undefined as undefined | number,
});

const rowStatus = ref<RowStatus>("idle");

const telecomPendingData = ref<Telecom[]>([]);

watch(
  propData,
  (v) => {
    telecomPendingData.value = v || [];
  },
  { immediate: true },
);

function sortData(v: Telecom[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "trxno", order: sorts?.["sort_by_trxno"] },
    { key: "txtime", order: sorts?.["sort_by_txtime"] },
    { key: "cusid", order: sorts?.["sort_by_cusid"] },
    { key: "custype", order: sorts?.["sort_by_custype"] },
    { key: "txamt", order: sorts?.["sort_by_txamt"] },
    { key: "res_code", order: sorts?.["sort_by_res_code"] },
    { key: "readable_des", order: sorts?.["sort_by_res_des"] },
    { key: "pvdid", order: sorts?.["sort_by_pvdid"] },
  ]);
}

function mutateData(v: Telecom[]) {
  return v.map((value, index) => ({
    ...value,

    can_delete_row: true,
    readable_amount: formatNumber(value.txamt),
    txtime_number: parseInt(dayjs(value.txtime).format("YYYYMMDDHHmmss")),
    readable_txtime: dayjs(value.txtime).format(dateStr.dateTime),
    readable_des: message[value.res_des] || value.res_des,
  }));
}

const data = ref<Telecom[]>([]);
const originalData = ref<Telecom[]>([]);

function globalFilter(data: Telecom[], inputValue: string) {
  return data.filter((v) => {
    return (
      v.readable_txtime?.includes?.(inputValue) ||
      v.txtime?.toString()?.includes?.(inputValue) ||
      v.trxno.toString()?.includes?.(inputValue) ||
      v.cusid?.includes?.(inputValue) ||
      v.custype?.includes?.(inputValue) ||
      v.readable_amount?.includes?.(inputValue) ||
      v.res_code?.includes?.(inputValue) ||
      v.readable_des?.includes?.(inputValue) ||
      v.pvdid.includes?.(inputValue)
    );
  });
}

const dataLength = ref(0);

watch(
  originalData,
  (v) => {
    dataLength.value = v.length;
  },
  { immediate: true },
);

const columnHelper = createColumnHelper<Telecom>();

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

const mainColumns: ColumnDef<Telecom, any>[] = [
  columnHelper.accessor(
    (r, i) => getSerialNumber(i, dataTableFilters.value.current_page, dataTableFilters.value.limit),
    {
      enableResizing: false,
      id: "no",
      cell: (info) => checkUnmatchedCell(info.getValue()),
      header: () => "ລຳດັບ",
      footer: (props) => props.column.id,
    },
  ),
  columnHelper.accessor((row) => row.trxno, {
    id: "trxno",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ລະຫັດລາຍການ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.txtime, {
    id: "txtime",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ວັນທີ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.txtime_number, {
    id: "txtime_number",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ເລກວັນທີ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.cusid, {
    id: "cusid",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ເບີໂທ/ລະຫັດລູກຄ້າ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.custype, {
    id: "custype",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ປະເພດເບີ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_amount, {
    id: "txamt",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ຈຳນວນເງິນ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.res_code, {
    id: "res_code",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ລະຫັດຕອບກັບ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_des, {
    id: "res_des",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ຄຳອະທິບາຍ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.pvdid, {
    id: "pvdid",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ຜູ້ໃຫ້ບໍລິການ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.details.status, {
    enableSorting: false,
    id: "status",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ສະຖານະ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.details.file_name, {
    enableSorting: false,
    id: "file_name",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ຊື່ໄຟລ໌",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => JSON.stringify(row.details.description), {
    enableSorting: false,
    id: "mapping_description",
    cell: (info) => checkUnmatchedCell(info.getValue()),
    header: () => "ລາຍລະອຽດການແມັບ",
    footer: (props) => props.column.id,
  }),
];

const telecomPendingColumns = ref([...mainColumns]);

watch(
  rowStatus,
  () => {
    telecomPendingColumns.value = [
      ...(rowStatus.value === "found" ? [selectColumn] : []),
      ...mainColumns,
    ];
  },
  { immediate: true },
);

function handleResetFieldFilters() {}

const noSortField = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "no",
  value: "",
});

const trxNoSortField = useRefRef<DynamicField>({
  id: "trxno",
  name: "sort_by_trxno",
  type: "sort",
  label: "trxno",
  value: "",
});

const txTimeSortField = useRefRef<DynamicField>({
  id: "txtime",
  name: "sort_by_txtime",
  type: "sort",
  label: "txtime",
  value: "",
});

const txTimeNumberSortField = useRefRef<DynamicField>({
  id: "txtime_number",
  name: "sort_by_txtime_number",
  type: "sort",
  label: "txtime_number",
  value: "",
});

const cusidSortField = useRefRef<DynamicField>({
  id: "cusid",
  name: "sort_by_cusid",
  type: "sort",
  label: "cusid",
  value: "",
});

const custypeSortField = useRefRef<DynamicField>({
  id: "custype",
  name: "sort_by_custype",
  type: "sort",
  label: "custype",
  value: "",
});

const txamtSortField = useRefRef<DynamicField>({
  id: "txamt",
  name: "sort_by_txamt",
  type: "sort",
  label: "txamt",
  value: "",
});

const resCodeSortField = useRefRef<DynamicField>({
  id: "res_code",
  name: "sort_by_res_code",
  type: "sort",
  label: "res_code",
  value: "",
});

const resDesSortField = useRefRef<DynamicField>({
  id: "res_des",
  name: "sort_by_res_des",
  type: "sort",
  label: "res_des",
  value: "",
});

const pvdidSortField = useRefRef<DynamicField>({
  id: "pvdid",
  name: "sort_by_pvdid",
  type: "sort",
  label: "pvdid",
  value: "",
});

function fullOptionFilter(data: Telecom[]) {
  return fetchPaginatedData(
    sortData(data || [], {
      sort_by_no: noSortField.value.value.value,
      sort_by_trxno: trxNoSortField.value.value.value,
      sort_by_txtime: txTimeSortField.value.value.value,
      sort_by_txtime_number: txTimeNumberSortField.value.value.value,
      sort_by_cusid: cusidSortField.value.value.value,
      sort_by_custype: custypeSortField.value.value.value,
      sort_by_txamt: txamtSortField.value.value.value,
      sort_by_res_code: resCodeSortField.value.value.value,
      sort_by_res_des: resDesSortField.value.value.value,
      sort_by_pvdid: pvdidSortField.value.value.value,
    }),
    dataTableFilters.value.current_page,
    dataTableFilters.value.limit,
  ).data;
}

watch(
  () => telecomPendingData.value,
  (v) => {
    const result = globalFilter(mutateData(v || []), dataTableFilters.value.filter_global || "");
    if (result.length > 0) {
      rowStatus.value = "found";
    } else {
      rowStatus.value = "not found";
    }
    data.value = fullOptionFilter(result);
    originalData.value = mutateData(v || []);
  },
  { immediate: true },
);

function handleResetSortFields() {
  noSortField.reset();
  trxNoSortField.reset();
  txTimeSortField.reset();
  txTimeNumberSortField.reset();
  cusidSortField.reset();
  custypeSortField.reset();
  txamtSortField.reset();
  resCodeSortField.reset();
  resDesSortField.reset();
  pvdidSortField.reset();
}

function handleFieldFilterChange(e: any) {}

function handleGlobalSearchSubmit() {
  const filterGlobalValue = dataTableFilters.value?.filter_global || "";
  updateDataTableFilters("current_page", 1);
  updateDataTableFilters("offset", undefined);

  updateDataTableFilters("filter_global", filterGlobalValue);

  const filteredOriginalData = globalFilter(originalData.value, filterGlobalValue);

  if (filterGlobalValue) {
    data.value = fullOptionFilter(filteredOriginalData);
    dataLength.value = filteredOriginalData.length;
  } else {
    data.value = fullOptionFilter(originalData.value);
    dataLength.value = originalData.value.length;
  }

  if (data.value.length > 0) {
    rowStatus.value = "found";
  } else {
    rowStatus.value = "not found";
  }
}

function handleSortFieldChange(e: any) {
  trxNoSortField.update("value", e.value, e.name);
  txTimeSortField.update("value", e.value, e.name);
  txTimeNumberSortField.update("value", e.value, e.name);
  cusidSortField.update("value", e.value, e.name);
  custypeSortField.update("value", e.value, e.name);
  txamtSortField.update("value", e.value, e.name);
  resCodeSortField.update("value", e.value, e.name);
  resDesSortField.update("value", e.value, e.name);
  pvdidSortField.update("value", e.value, e.name);
}

function handleFilterSubmit(e: any) {}

function handleSortSubmit(e: any) {
  data.value = fetchPaginatedData(
    sortData(originalData.value, e),
    dataTableFilters.value.current_page,
    dataTableFilters.value.limit,
  ).data;
}

function handleResetFilters() {
  handleResetFieldFilters();
  handleResetSortFields();
  resetDataTableFilters();
  data.value = fullOptionFilter(originalData.value);
  dataLength.value = originalData.value.length;

  if (data.value.length > 0) {
    rowStatus.value = "found";
  } else {
    rowStatus.value = "not found";
  }
}

function handlePageSelectionChange(e: any) {
  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("current_page", 1);

  updateDataTableFilters("limit", e);

  data.value = fullOptionFilter(
    globalFilter(originalData.value, dataTableFilters.value.filter_global || ""),
  );
}

function handlePaginationChange(e: any) {
  updateDataTableFilters("current_page", e);
  updateDataTableFilters("offset", (e - 1) * (dataTableFilters.value.limit || 0));
  data.value = fullOptionFilter(
    globalFilter(originalData.value, dataTableFilters.value.filter_global || ""),
  );
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const telecomProviderField = useRefRef<DynamicField>({
  name: "telecom_provider",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  disableErrorMessage: true,
  options: telecomPendingProviders,
  fieldControllerAttributes: {
    class: "w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

const idActiveUpdated = ref();

function handleFormFieldsChange(e: any) {}

function handleFormSearchingFieldsChange(e: any) {
  if (e.isNull === undefined) {
    telecomProviderField.update("value", e.value, e.name);
  } else {
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {}

function handleCreatedFormOnUpdatingData() {}

function handleResetFields() {}

function handleFormOnHidden(e: any) {
  handleResetFields();
}

async function handleUpdatedFormFieldsSubmit(e: any) {}

function handleUpdatedFormOnUpdatingData(e: any) {}

async function handleDeleteOne(index: number) {}

async function handleDeleteAll(indexes: number[]) {}

async function handleDeleteOneForever(index: number) {}

async function handleDeleteAllForever(indexes: number[]) {}

function handleExportXlsxTableData() {
  const result = _.map(
    originalData.value.map((v, i) => ({
      i: i + 1,
      ...v,
    })),
    (obj) =>
      _.pick(obj, [
        "i",
        "trxno",
        "txtime",
        "txtime_number",
        "cusid",
        "custype",
        "txamt",
        "res_code",
        "res_des",
        "pvdid",
      ]),
  );
  exportTableToExcelFromJson(result, undefined, [
    [
      "no",
      "trxno",
      "txtime",
      "txtime_number",
      "cusid",
      "custype",
      "txamt",
      "res_code",
      "res_des",
      "pvdid",
    ],
  ]);
}

async function handleSearchPendingDataSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        telecomPendingData.value = res.data.body;
      } else {
        addToast(JSON.stringify(res.errors), "error");
        rowStatus.value = "not found";
      }
    }

    rowStatus.value = "loading";
    dataLength.value = 0;
    const res = await $ppFetch<Response<PendingTelecom>>(apiPath.reconcile.getTelecomPendingData, {
      method: "POST",
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      body: {
        provider_code: e.telecom_provider.id || undefined,
      },
    });

    handleResponse(res);
  } finally {
  }
}

async function handleMarkingAsSuccess() {
  try {
    isMarkingAsSuccess.value = true;
    const body = data.value
      .filter((_, index) => rowSelection.value.includes(index))
      .map((value) => ({ name: value.pvdid, value: value.trxno }));

    function handleResponse(res: any) {
      if (res.status === 200) {
        updateDataTableFilters("offset", undefined);
        updateDataTableFilters("current_page", 1);
        dataTableRef.value?.table?.resetRowSelection();
        handleSearchPendingDataSubmit({ telecom_provider: telecomProviderField.value.value.value });
        addToast(JSON.stringify("ຢືນຢັນເປັນລາຍການສຳເລັດ, ສຳເລັດ"), "success");
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    const res = await $ppFetch<Response<PendingTelecom>>(apiPath.reconcile.markAsSuccess, {
      method: "POST",
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      body,
    });

    handleResponse(res);
  } finally {
    isMarkingAsSuccess.value = false;
  }
}

async function handleMarkingAsRefund() {
  try {
    isMarkingAsFailed.value = true;
    const body = data.value
      .filter((_, index) => rowSelection.value.includes(index))
      .map((value) => ({ name: value.pvdid, value: value.trxno }));

    function handleResponse(res: any) {
      if (res.status === 200) {
        updateDataTableFilters("offset", undefined);
        updateDataTableFilters("current_page", 1);
        dataTableRef.value?.table?.resetRowSelection();
        handleSearchPendingDataSubmit({ telecom_provider: telecomProviderField.value.value.value });
        addToast(JSON.stringify("ຢືນຢັນເປັນລາຍການ refund, ສຳເລັດ"), "success");
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    const res = await $ppFetch<Response<PendingTelecom>>(apiPath.reconcile.markAsRefund, {
      method: "POST",
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      body,
    });

    handleResponse(res);
  } finally {
    isMarkingAsFailed.value = false;
  }
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ກວດສອບລາຍການຄົງຄ້າງ", url: "/telecom-uploaded-files" },
  ]),
);
</script>
<template>
  <PreLoad>
    <div class="flex flex-col gap-y-4 overflow-auto">
      <div class="overflow-auto grid">
        <DataTable
          ref="dataTableRef"
          sort-mode="attached"
          id="menu-management"
          create-form-title="ເພີ່ມຂໍ້ມູນ"
          update-form-title="ອັບເດດຂໍ້ມູນ"
          :rows="data"
          :rowStatus
          :columns="telecomPendingColumns"
          :totalCount="dataLength.toString()"
          v-model:globalSearch="dataTableFilters.filter_global"
          @globalSearchSubmit="handleGlobalSearchSubmit"
          :fieldsFilter="[]"
          :fieldsSort="[
            trxNoSortField.value.value,
            txTimeSortField.value.value,
            txTimeNumberSortField.value.value,
            cusidSortField.value.value,
            txamtSortField.value.value,
            custypeSortField.value.value,
            resCodeSortField.value.value,
            resDesSortField.value.value,
            pvdidSortField.value.value,
          ]"
          :numberOfRowPerPage="dataTableFilters.limit"
          :currentPage="dataTableFilters.current_page"
          v-model:isCreatedDialogOpen="isCreatedDialogOpen"
          v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
          :createdFormFields="[]"
          :updatedFormFields="[]"
          :createdFormSchema="createdMenuSchema"
          :updatedFormSchema="updatedMenuSchema"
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
          @fieldSortChange="handleSortFieldChange"
          @sortSubmit="handleSortSubmit"
          disabled-deleting-forever
          disabled-action
          disabled-deleting
          disabled-filter
          disabled-creating
          :is-creating
          :is-updating
        >
          <template #panel-left-header v-if="rowSelection.length > 0">
            <ConfirmPopper :action="handleMarkingAsSuccess">
              <template #default="{ onConfirm }">
                <Button class="h-[35px]" variant="outlined" @click="onConfirm">
                  <span v-if="!isMarkingAsSuccess">ຢືນຢັນເປັນລາຍການສຳເລັດ</span>
                  <Spinner01
                    v-if="isMarkingAsSuccess"
                    :loader-attributes="{ class: `!w-[25px] !h-[25px]` }"
                  />
                  <Badge :value="rowSelection.length" severity="success"></Badge>
                </Button>
              </template>
            </ConfirmPopper>
            <ConfirmPopper :action="handleMarkingAsRefund">
              <template #default="{ onConfirm }">
                <Button
                  class="h-[35px]"
                  variant="outlined"
                  severity="danger"
                  :badge="rowSelection.length.toString()"
                  @click="onConfirm"
                >
                  <span v-if="!isMarkingAsFailed">ຢືນຢັນເປັນລາຍການ refund</span>
                  <Spinner01
                    v-if="isMarkingAsFailed"
                    :loader-attributes="{ class: `!w-[25px] !h-[25px]` }"
                  />
                  <Badge :value="rowSelection.length" severity="danger"></Badge>
                </Button>
              </template>
            </ConfirmPopper>
          </template>
        </DataTable>
      </div>
    </div>
  </PreLoad>
</template>
