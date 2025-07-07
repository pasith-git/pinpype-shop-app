<script setup lang="tsx">
import { fetchPaginatedData, formatNumber } from "#imports";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import type Telecom from "@/interfaces/models/telecom.model";
import {
  telecomPendingProviders,
  type PendingTelecom,
  type TelecomReconcile,
} from "@/interfaces/models/telecom.model";
import { useToast } from "@/lib/toast/useToast";
import { createdMenuSchema, updatedMenuSchema } from "@/schemas/menu.schema";
import type { DynamicField } from "@/types/field";
import { Icon } from "@iconify/vue";
import { createColumnHelper, type ColumnDef } from "@tanstack/vue-table";
import _ from "lodash";
import { storeToRefs } from "pinia";
import Badge from "primevue/badge";
import Checkbox from "primevue/checkbox";
import Divider from "primevue/divider";
import Popover from "primevue/popover";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import ConfirmPopper from "~/components/features/ConfirmPopper.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { dateStr } from "~/constants/feature.constant";
import message from "~/constants/message.constant";
import {
  telecomCheckingPendingDataSchema,
  telecomComparedFileFileDailyStandAloneSchema,
} from "~/schemas/telecom.schema";
import { useFeatureStore } from "~/store/feature";
import { useLoadingStore } from "~/store/loading";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { dynamicMultiSort } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import TelecomComparedDaily from "./telecomComparedDaily.vue";

const screenWidth = window.innerWidth;

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const loadingStore = useLoadingStore();

const loadingStoreRefs = storeToRefs(loadingStore);

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = ref(true);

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
const canMarkAsSuccess = ref(false);
const canMarkAsRefunded = ref(false);

const opUnmatched = ref();
const opMatched = ref();

const comparedFileFormRef = ref();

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

const activeComparingData = useRefRef({
  name: "active_comparing_data",
  imported_item_length: 0,
  matched_items: {
    data: [] as TelecomReconcile[],
  },
  unmatched_items: {
    data: [] as TelecomReconcile[],
  },
});

const rowStatus = ref<RowStatus>("idle");

const telecomPendingData = ref<Telecom[]>([]);

const isComparing = ref(false);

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
    readable_txtime: dayjs(value.txtime).format(dateStr.dateTime),
    readable_amount: formatNumber(value.txamt || 0),
    readable_des: message[value.res_des],
  }));
}

const data = ref<Telecom[]>([]);
const originalData = ref<Telecom[]>([]);

const selectedData = computed(() => {
  return data.value.filter((_, index) => rowSelection.value.includes(index));
});

function globalFilter(data: Telecom[], inputValue: string) {
  return data.filter((v) => {
    return (
      v.txtime?.toString()?.includes(inputValue) ||
      v.trxno?.includes(inputValue) ||
      v.cusid?.includes(inputValue) ||
      v.custype?.includes(inputValue) ||
      v.txamt?.toString()?.includes(inputValue) ||
      v.readable_amount?.toString()?.includes(inputValue) ||
      v.res_code?.includes(inputValue) ||
      v.readable_des?.includes(inputValue) ||
      v.pvdid.includes(inputValue)
    );
  });
}

const dataLength = ref(0);

watch(originalData, (v) => {
  dataLength.value = v.length;
});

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

const isViewRawDataEnabled = ref(false);
const activeViewRawData = ref<Telecom | null>(null);

const viewRawDataColumn = columnHelper.accessor("view_raw_data", {
  enableResizing: false,
  header: () => "ຂໍ້ມູນດິບ",
  cell: ({ row }) => {
    return h(
      "button",
      {
        onClick: () => {
          isViewRawDataEnabled.value = true;
          activeViewRawData.value = telecomPendingData.value[row.index] || null;
        },
        style: { display: "flex" },
      },
      [
        h(Icon, {
          icon: "pajamas:eye",
          height: "none",
          style: { width: "20px", height: "20px" },
        }),
      ],
    );
  },
  footer: (props) => props.column.id,
});

const mainColumns: ColumnDef<Telecom, any>[] = [
  columnHelper.accessor(
    (r, i) => getSerialNumber(i, dataTableFilters.value.current_page, dataTableFilters.value.limit),
    {
      enableResizing: false,
      id: "no",
      cell: (info) => info.getValue(),
      header: () => "ລຳດັບ",
      footer: (props) => props.column.id,
    },
  ),
  columnHelper.accessor((row) => row.trxno, {
    id: "trxno",
    cell: (info) => info.getValue(),
    header: () => "ລະຫັດລາຍການ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.txtime, {
    id: "txtime",
    cell: (info) => info.getValue(),
    header: () => "ວັນທີ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.cusid, {
    id: "cusid",
    cell: (info) => info.getValue(),
    header: () => "ເບີໂທ/ລະຫັດລູກຄ້າ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.custype, {
    id: "custype",
    cell: (info) => info.getValue(),
    header: () => "ປະເພດເບີ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => formatNumber(row.txamt), {
    id: "txamt",
    cell: (info) => info.getValue(),
    header: () => "ຈຳນວນເງິນ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.res_code, {
    id: "res_code",
    cell: (info) => info.getValue(),
    header: () => "ລະຫັດຕອບກັບ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.readable_des, {
    id: "res_des",
    cell: (info) => info.getValue(),
    header: () => "ຄຳອະທິບາຍ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.pvdid, {
    id: "pvdid",
    cell: (info) => info.getValue(),
    header: () => "ຜູ້ໃຫ້ບໍລິການ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
];

const telecomPendingColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  telecomPendingColumns.value = [
    ...(rowStatus.value === "found" ? [selectColumn] : []),
    ...mainColumns,
  ];
});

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

const isTriggeredUpdatingTelecomPending = ref(false);

/* onMounted(() => {
  const storedIsTriggeredUpdatingTelecomPending = localStorage.getItem(
    "is_triggered_updating_telecom_pending",
  );

  let parsedStoredIsTriggeredUpdatingTelecomPending = false;
  if (storedIsTriggeredUpdatingTelecomPending) {
    try {
      parsedStoredIsTriggeredUpdatingTelecomPending = JSON.parse(
        storedIsTriggeredUpdatingTelecomPending,
      );

      parsedStoredIsTriggeredUpdatingTelecomPending =
        typeof parsedStoredIsTriggeredUpdatingTelecomPending === "boolean"
          ? parsedStoredIsTriggeredUpdatingTelecomPending
          : false;
    } catch (e) {}

    isTriggeredUpdatingTelecomPending.value = parsedStoredIsTriggeredUpdatingTelecomPending;
  }

  const storedTelecomPendingData = localStorage.getItem("telecom_pending_data");

  if (storedTelecomPendingData) {
    let parsedStoredTelecomPendingData = [];
    try {
      parsedStoredTelecomPendingData = JSON.parse(storedTelecomPendingData);
    } catch (e) {}
    telecomPendingData.value = Array.isArray(parsedStoredTelecomPendingData)
      ? parsedStoredTelecomPendingData
      : [];
  }
}); */

watch(
  () => telecomPendingData.value,
  (v) => {
    const result = globalFilter(mutateData(v || []), dataTableFilters.value.filter_global || "");
    if (!isTriggeredUpdatingTelecomPending.value) {
      if (result.length > 0) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    }
    data.value = fullOptionFilter(result);
    originalData.value = mutateData(v || []);
    {
      const stored = localStorage.getItem("telecom_checking_pending_active_file");
      if (stored) {
        let parsedStored: any = {};
        try {
          parsedStored = JSON.parse(stored);

          comparedFileField.update("disabled", searchResult.value.toLowerCase() === "all");
        } catch (e) {}

        if (telecomProviderField.value.value.value.id?.toLowerCase() !== "all") {
          let file: File | null = null;
          try {
            const blob = new Blob([parsedStored?.file_data], {
              type: parsedStored?.file_details?.type,
            });

            file = new File([blob], parsedStored?.file_details?.name, {
              type: parsedStored?.file_details?.type,
              lastModified: new Date().getTime(),
            });
          } catch (e) {}

          if (file) {
            comparedFileField.update("value", file);
            handleComparingPendingDataSubmit({ compared_file: file }, true);
          }
        }
      }
    }
  },
);

function handleResetSortFields() {
  noSortField.reset();
  trxNoSortField.reset();
  txTimeSortField.reset();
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

const comparedFileField = useRefRef<DynamicField>({
  name: "compared_file",
  type: "file2",
  label: "ເລືອກໄຟລ໌ (ໄຟລ໌ຈາກແຈ້ງຕອບທີ່ຈະສົມທຽບກັບລາຍການຄົງຄ້າງ csv|xlsx|xls)",
  value: "",
  disableErrorMessage: true,
  fieldControllerAttributes: {
    class: "w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກໄຟລ໌",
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

function handleFormComparingFieldsChange(e: any) {
  if (e.isNull === undefined) {
    comparedFileField.update("value", e.value, e.name);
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

function handleExportXlsxTableData(inputData: any) {
  const result = _.map(
    inputData.map((v, i) => ({
      i: i + 1,
      ...v,
    })),
    (obj) =>
      _.pick(obj, ["trxno", "txtime", "cusid", "custype", "txamt", "res_code", "res_des", "pvdid"]),
  );

  const firstDate = inputData[0].txtime;
  const isSameDate = inputData.every(
    (row) => dayjs(firstDate).format("DD/MM/YYYY") === dayjs(row.txtime).format("DD/MM/YYYY"),
  );

  const sortedDates = inputData.sort(
    (a, b) => new Date(a.txtime).getTime() - new Date(b.txtime).getTime(),
  );

  const startDate = dayjs(sortedDates[0].txtime).format("YYYYMMDD");
  const endDate = dayjs(sortedDates[sortedDates.length - 1].txtime).format("YYYYMMDD");

  let excelName = `${telecomProviderField.value.value.value.name.toUpperCase()}_${isSameDate ? dayjs(firstDate).format("YYYYMMDD") : `${startDate}-${endDate}`}`;

  exportTableToExcelFromJson(result, excelName, [
    ["trxno", "txtime", "cusid", "custype", "txamt", "res_code", "res_des", "pvdid"],
  ]);
}

function handleDownloadReconcile(data: any) {
  const result = _.map(
    (data || []).map((v, i) => ({
      ...v,
    })),
    (obj) => _.pick(obj, ["trxno", "txtime", "cusid", "custype", "txamt", "pvdid"]),
  );

  const firstDate = data[0].txtime;
  const isSameDate = data.every(
    (row) => dayjs(firstDate).format("DD/MM/YYYY") === dayjs(row.txtime).format("DD/MM/YYYY"),
  );

  const sortedDates = data.sort(
    (a, b) => new Date(a.txtime).getTime() - new Date(b.txtime).getTime(),
  );

  const startDate = dayjs(sortedDates[0].txtime).format("YYYYMMDD");
  const endDate = dayjs(sortedDates[sortedDates.length - 1].txtime).format("YYYYMMDD");

  let excelName = `${telecomProviderField.value.value.value.name.toUpperCase()}_${isSameDate ? dayjs(firstDate).format("YYYYMMDD") : `${startDate}_${endDate}`}`;

  exportTableToExcelFromJson(result, excelName, [
    ["trxno", "txtime", "cusid", "custype", "txamt", "pvdid"],
  ]);
}

const searchResult = ref("");

async function handleSearchPendingDataSubmit(e: any) {
  localStorage.setItem(
    "telecom_checking_pending_active_provider",
    JSON.stringify(e.telecom_provider),
  );
  searchResult.value = e.telecom_provider.name || "";
  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("current_page", 1);
  dataTableRef.value?.table?.resetRowSelection();

  comparedFileField.update("disabled", searchResult.value.toLowerCase() === "all");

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

async function handleComparingPendingDataSubmit(e: any, disabledToast: boolean = false) {
  const reader = new FileReader();

  reader.onload = () => {
    const fileText = reader.result;
    localStorage.setItem(
      "telecom_checking_pending_active_file",
      JSON.stringify({
        file_details: {
          name: e.compared_file.name,
          size: e.compared_file.size,
          type: e.compared_file.type,
        },
        file_data: fileText,
      }),
    );
  };

  reader.readAsText(e.compared_file);

  if (isComparing.value) {
    return;
  }

  isComparing.value = true;
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        if (!disabledToast) {
          addToast("ສົມທຽບສຳເລັດ", "success");
        }
        if (res.data.matched_items && res.data.matched_items.length > 0) {
          canMarkAsSuccess.value = true;
        }
        if (res.data.unmatched_items && res.data.unmatched_items.length > 0) {
          canMarkAsRefunded.value = true;
        }
        activeComparingData.update("matched_items", {
          data: res.data.matched_items,
        });
        activeComparingData.update("unmatched_items", {
          data: res.data.unmatched_items,
        });
        activeComparingData.update("imported_item_length", res.data.imported_item_length || 0);
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    const result = _.map(
      originalData.value.map((v, i) => ({
        i: i + 1,
        ...v,
      })),
      (obj) =>
        _.pick(obj, [
          "trxno",
          "txtime",
          "cusid",
          "custype",
          "txamt",
          "res_code",
          "res_des",
          "pvdid",
        ]),
    );
    const blobBaseFile = generateBlobExcelFromJson(result, undefined, [
      ["trxno", "txtime", "cusid", "custype", "txamt", "res_code", "res_des", "pvdid"],
    ]);

    const formData = new FormData();
    formData.append("base_file", blobBaseFile, "base_file.xlsx");
    formData.append("compared_file", e.compared_file);
    const res = await $ppFetch<Response<any>>(apiPath.reconcile.compareCurrentReconcile, {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "POST",
      body: formData,
    });
    handleResponse(res);
  } finally {
    isComparing.value = false;
  }
}

const isMarkingAsSuccessByFiles = ref(false);

async function handleMarkingAsSuccess(inputData: any) {
  loadingStoreRefs.processMarkingAsSuccessOnCheckingPending.value = true;
  loadingStoreRefs.processMarkingAsSuccessOnCheckingBalances.value = true;
  try {
    isMarkingAsSuccess.value = true;
    const baseBody = inputData.map((value) => value.trxno.toString());
    const body = originalData.value
      .filter((value) => baseBody.includes(value.trxno))
      .map((value) => {
        let pvdid = value.pvdid.toUpperCase();
        if (pvdid == "BEELINE") pvdid = "TPLUS";
        if (pvdid == "LTC") pvdid = "LAOTEL";
        return { name: pvdid, value: value.trxno };
      });

    function handleResponse(res: any) {
      if (res.status === 200) {
        updateDataTableFilters("offset", undefined);
        updateDataTableFilters("current_page", 1);
        dataTableRef.value?.table?.resetRowSelection();
        activeComparingData.reset();
        handleSearchPendingDataSubmit({ telecom_provider: telecomProviderField.value.value.value });
        addToast(`ຢືນຢັນ ${body.length} ລາຍການ ສຳເລັດ`, "success");
        canMarkAsSuccess.value = false;
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    if (isMarkingAsSuccessByFiles.value) {
      if (telecomProviderField.value.value.value?.id?.toLowerCase() !== "all") {
        const formData = new FormData();
        let pvdid = telecomProviderField.value.value.value?.id || "";
        if (pvdid == "LTC") pvdid = "LAOTEL";
        formData.append("provider", pvdid);
        formData.append("file", comparedFileField.value.value.value);
        const res = await $ppFetch<Response<any>>(apiPath.reconcile.importComparedFiles, {
          onRefresh(res: any) {
            handleResponse(res);
          },
          onFailed(res: any) {
            addToast(JSON.stringify(res._data?.errors), "error");
          },
          method: "POST",
          body: formData,
        });
        handleResponse(res);
      } else {
        addToast("ກະລຸນາເລືອກຜູ້ໃຫ້ບໍລິການ", "error");
        return;
      }
    } else {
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
    }
  } finally {
    loadingStoreRefs.processMarkingAsSuccessOnCheckingPending.value = false;
    loadingStoreRefs.processMarkingAsSuccessOnCheckingBalances.value = false;
    isMarkingAsSuccess.value = false;
  }
}

async function handleMarkingAsSuccessByFiles(inputData: any) {
  isMarkingAsSuccessByFiles.value = true;
  await handleMarkingAsSuccess(inputData);
  isMarkingAsSuccessByFiles.value = false;
}

async function handleMarkingAsRefunded(refundedData: any) {
  loadingStoreRefs.processMarkingAsRefundedOnCheckingPending.value = true;
  loadingStoreRefs.processMarkingAsRefundedOnCheckingBalances.value = true;
  try {
    isMarkingAsFailed.value = true;
    const baseBody = refundedData.map((value) => value.trxno.toString());
    const body = originalData.value
      .filter((value) => baseBody.includes(value.trxno))
      .map((value) => {
        let pvdid = value.pvdid.toUpperCase();
        if (pvdid == "BEELINE") pvdid = "TPLUS";
        if (pvdid == "LTC") pvdid = "LAOTEL";
        return { name: pvdid, value: value.trxno };
      });

    function handleResponse(res: any) {
      if (res.status === 200) {
        updateDataTableFilters("offset", undefined);
        updateDataTableFilters("current_page", 1);
        dataTableRef.value?.table?.resetRowSelection();
        activeComparingData.reset();
        comparedFileField.reset();
        handleSearchPendingDataSubmit({ telecom_provider: telecomProviderField.value.value.value });
        addToast(`ຢືນຢັນ ${body.length} ລາຍການ refunded`, "success");
        opUnmatched.value.hide();
        canMarkAsRefunded.value = false;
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
    loadingStoreRefs.processMarkingAsRefundedOnCheckingPending.value = false;
    loadingStoreRefs.processMarkingAsRefundedOnCheckingBalances.value = false;
    isMarkingAsFailed.value = false;
  }
}

const previewActiveData = (event, no) => {
  if (no === 1) {
    opMatched.value.show(event);
  } else {
    opUnmatched.value.show(event);
  }
};

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ກວດສອບລາຍການຄົງຄ້າງ", url: "/telecom-uploaded-files" },
  ]),
);

function sortGroupedDataCount(data: any) {
  return Object.entries(data).reduce((acc: any, [type, statuses]: any[]) => {
    acc[type] = Object.fromEntries(
      Object.entries(statuses).sort(([, a]: any[], [, b]: any[]) => b.count - a.count),
    );
    return acc;
  }, {});
}

onMounted(() => {
  {
    const stored = localStorage.getItem("telecom_checking_pending_active_provider");
    if (stored) {
      let parsedStored: any = {};
      try {
        parsedStored = JSON.parse(stored);
        if (parsedStored?.id?.toLowerCase() === "all") {
          searchResult.value = "ALL";
        }

        comparedFileField.update("disabled", searchResult.value.toLowerCase() === "all");
      } catch (e) {}

      telecomProviderField.update("value", parsedStored);
      if (telecomProviderField.value.value.value?.id) {
        handleSearchPendingDataSubmit({
          telecom_provider: telecomProviderField.value.value.value,
        });
      }
    }
  }
});

watch(
  [() => telecomProviderField.value.value.value, () => featureStore.triggerCount],
  ([v1, v2], [ov1, ov2]) => {
    if (v1 && v2 > ov2) {
      handleSearchPendingDataSubmit({
        telecom_provider: v1,
      });
    }
  },
);

const groupedDataCount = computed(() => {
  /* let storedTelecomPendingData = localStorage.getItem("telecom_pending_data");

  try {
    storedTelecomPendingData = JSON.parse(storedTelecomPendingData || "[]");
  } catch (e) {} */

  const result =
    searchResult.value === "ALL" &&
    /* Array.isArray(storedTelecomPendingData) && */
    originalData.value.length > 0
      ? sortGroupedDataCount(
          originalData.value.reduce((acc: any, item) => {
            if (item.pvdid) {
              acc[item.pvdid] = {
                count: (acc[item.pvdid]?.count || 0) + 1,
                amount: (acc[item.pvdid]?.amount || 0) + (item.txamt || 0),
              };
            }

            return acc;
          }, {}),
        )
      : {};
  return result;
});
</script>
<template>
  <PreLoad>
    <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
    <template v-else>
      <Dialog
        @hide="
          () => {
            isViewRawDataEnabled = false;
            activeViewRawData = null;
          }
        "
        v-model:visible="isViewRawDataEnabled"
        :style="{ width: `550px` }"
        :modal="true"
        class="headless-ui-shadow border border-solid border-[#c3c3c3]"
        :pt="{ pcCloseButton: { class: `bg-gray-400` } }"
        :closeButtonProps="{
          class: `!bg-gray-300 !border-gray-300 !w-[2rem] !h-[2rem] !hover:bg-gray-400 !hover:border-gray-400`,
        }"
      >
        <template #closeicon>
          <Icon icon="fa-solid:times" :autofocus="false" />
        </template>
        <template #header>
          <div class="title font-bold text-lg">ສະແດງຂໍ້ມູນດິບ</div>
          <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
            <div class="wrapper p-3 rounded-full bg-[#7A8191] flex st-shadow">
              <Icon
                icon="pajamas:eye"
                height="none"
                :style="{ width: '24px', height: '24px', color: `white` }"
              />
            </div>
          </div>
        </template>
        <template #default>
          <div class="raw-content p-3">
            <pre>
              {{ JSON.stringify(activeViewRawData, null, 2) }}
            </pre>
          </div>
        </template>
      </Dialog>
      <div class="management-breadcrumb mb-4">
        <Breadcrumb :breadcrumbList />
      </div>
      <div class="flex flex-col gap-y-4 overflow-auto relative">
        <div class="rounded-md border border-solid border-[#d8d8d8] grid p-2">
          <div class="form w-fit">
            <DynamicForm
              @input-change="handleFormSearchingFieldsChange"
              :schema="telecomCheckingPendingDataSchema"
              @submit="handleSearchPendingDataSubmit"
              class="mt-0"
              :fieldList="[telecomProviderField.value.value]"
              :dynamicFormLayoutAttrs="{
                class: `mt-0 grid md-grid-cols-2 gap-y-4 lg-grid-cols-2 md:gap-4`,
              }"
            >
              <template #btn-submit-2>
                <div class="flex items-end h-full">
                  <button
                    label="Submit"
                    type="submit"
                    class="w-[120px] justify-center p-2 h-[35px] mt-auto flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
                  >
                    <Icon
                      icon="mdi:search"
                      height="none"
                      :style="{ width: '20px', height: '20px' }"
                    />
                    <span class="ml-1">ກວດຂໍ້ມູນ</span>
                  </button>
                </div>
              </template>
            </DynamicForm>
          </div>
        </div>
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
            @exportXlsxTableData="handleExportXlsxTableData(data)"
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
            enable-drawer-selection
            enabled-orig-exporting
            @exportXlsxOrigTableData="handleExportXlsxTableData(originalData)"
          >
            <template #drawer-selection-content>
              <div class="flex flex-col gap-y-2">
                <table class="drawer-selection-table">
                  <tbody>
                    <tr>
                      <td>ຈຳນວນລາຍການທັງໝົດ</td>
                      <td class="text-right">{{ originalData.length }}</td>
                    </tr>
                    <tr>
                      <td class="font-bold">ຈຳນວນລາຍການທີ່ເລືອກ</td>
                      <td class="text-right font-bold" ref="test">{{ selectedData.length }}</td>
                    </tr>
                    <tr>
                      <td>ຫັກລົບ</td>
                      <td class="text-right">{{ originalData.length - selectedData.length }}</td>
                    </tr>
                    <tr>
                      <td colspan="2"><Divider /></td>
                    </tr>
                    <tr>
                      <td>ຈຳນວນເງິນທັງໝົດ</td>
                      <td class="text-right">
                        {{
                          formatNumber(
                            originalData.reduce((sum, v) => sum + Number(v.txamt) || 0, 0),
                          )
                        }}
                      </td>
                    </tr>
                    <tr>
                      <td class="font-bold">ຈຳນວນເງິນຈາກລາຍການທີ່ເລືອກ</td>
                      <td class="text-right font-bold">
                        {{
                          formatNumber(
                            selectedData.reduce((sum, v) => sum + Number(v.txamt) || 0, 0),
                          )
                        }}
                      </td>
                    </tr>
                    <tr>
                      <td>ຫັກລົບ</td>
                      <td class="text-right">
                        {{
                          formatNumber(
                            originalData.reduce((sum, v) => sum + Number(v.txamt) || 0, 0) -
                              selectedData.reduce((sum, v) => sum + Number(v.txamt) || 0, 0),
                          )
                        }}
                      </td>
                    </tr>
                  </tbody>
                </table>
                <button
                  @click="handleExportXlsxTableData(selectedData)"
                  class="h-[35px] px-2 bg-[#23794D] rounded-[6px] text-white transition-all hover:bg-[#1b5f3c]"
                >
                  <div class="flex justify-center items-center gap-x-1">
                    <Icon icon="ri:file-excel-2-fill"></Icon>
                    <span>ດາວໂຫລດຂໍ້ມູນທີ່ເລືອກ</span>
                  </div>
                </button>
              </div>
            </template>
            <template #panel-tools-3 v-if="rowSelection.length > 0">
              <div class="flex">
                <ConfirmPopper
                  :action="
                    () =>
                      (() =>
                        handleMarkingAsSuccess(
                          data
                            .filter((_, index) => rowSelection.includes(index))
                            .map((v) => ({ trxno: v.trxno })),
                        ))()
                  "
                >
                  <template #default="{ onConfirm }">
                    <Button
                      class="h-[35px]"
                      variant="outlined"
                      severity="success"
                      :badge="rowSelection.length.toString()"
                      v-bind="{
                        onClick: (e) => {
                          if (
                            !isMarkingAsFailed &&
                            !loadingStore.processMarkingAsRefundedOnCheckingPending &&
                            !isMarkingAsSuccess &&
                            !loadingStore.processMarkingAsSuccessOnCheckingPending
                          ) {
                            onConfirm(e);
                          }
                        },
                      }"
                    >
                      <span
                        v-if="
                          !isMarkingAsSuccess &&
                          !loadingStore.processMarkingAsSuccessOnCheckingPending
                        "
                        >ຢືນຢັນເປັນລາຍການ success</span
                      >
                      <Spinner01
                        v-if="
                          isMarkingAsSuccess ||
                          loadingStore.processMarkingAsSuccessOnCheckingPending
                        "
                        :loader-attributes="{ class: `!w-[25px] !h-[25px]` }"
                      />
                      <Badge :value="rowSelection.length" severity="success"></Badge>
                    </Button>
                  </template>
                </ConfirmPopper>
                <div class="flex items-center mx-2 separator">
                  <Icon
                    icon="tabler:separator"
                    height="none"
                    :style="{ width: '20px', height: '20px' }"
                  />
                  <Icon
                    icon="tabler:separator"
                    height="none"
                    :style="{ width: '20px', height: '20px' }"
                  />
                  <Icon
                    icon="lucide:separator-vertical"
                    height="none"
                    :style="{ width: '20px', height: '20px' }"
                  />
                  <Icon
                    icon="tabler:separator"
                    height="none"
                    :style="{ width: '20px', height: '20px' }"
                  />
                  <Icon
                    icon="tabler:separator"
                    height="none"
                    :style="{ width: '20px', height: '20px' }"
                  />
                </div>
                <ConfirmPopper
                  :action="
                    () =>
                      (() =>
                        handleMarkingAsRefunded(
                          data
                            .filter((_, index) => rowSelection.includes(index))
                            .map((v) => ({ trxno: v.trxno })),
                        ))()
                  "
                >
                  <template #default="{ onConfirm }">
                    <Button
                      class="h-[35px]"
                      variant="outlined"
                      severity="danger"
                      :badge="rowSelection.length.toString()"
                      v-bind="{
                        onClick: (e) => {
                          if (
                            !isMarkingAsFailed &&
                            !loadingStore.processMarkingAsRefundedOnCheckingPending &&
                            !isMarkingAsSuccess &&
                            !loadingStore.processMarkingAsSuccessOnCheckingPending
                          ) {
                            onConfirm(e);
                          }
                        },
                      }"
                    >
                      <span
                        v-if="
                          !isMarkingAsFailed &&
                          !loadingStore.processMarkingAsRefundedOnCheckingPending
                        "
                        >ຢືນຢັນເປັນລາຍການ refund</span
                      >
                      <Spinner01
                        v-if="
                          isMarkingAsFailed ||
                          loadingStore.processMarkingAsRefundedOnCheckingPending
                        "
                        :loader-attributes="{ class: `!w-[25px] !h-[25px]` }"
                      />
                      <Badge :value="rowSelection.length" severity="danger"></Badge>
                    </Button>
                  </template>
                </ConfirmPopper>
              </div>
            </template>
            <template #panel-under-global-search v-if="originalData.length > 0">
              <div class="relative">
                <div
                  v-if="
                    isMarkingAsSuccess ||
                    isMarkingAsFailed ||
                    loadingStore.processMarkingAsRefundedOnCheckingPending ||
                    loadingStore.processMarkingAsSuccessOnCheckingPending
                  "
                  class="absolute w-full h-full rounded z-10"
                  :style="{
                    backgroundColor: 'rgba(247,247,247,.5)',
                  }"
                >
                  <div class="flex items-center justify-center w-full h-full">
                    <Spinner01 />
                  </div>
                </div>
                <div class="flex gap-x-4 items-center">
                  <div class="flex flex-col text-[#4c5c79] mt-3 shrink-0">
                    <div class="text-xl underline">
                      ຜູ້ໃຫ້ບໍລິການ
                      <span class="font-bold">{{ searchResult }}</span>
                    </div>
                    <div class="flex items-center h-[35px] text-xl">
                      ລວມ
                      <span class="font-bold mx-1">{{ originalData.length.toLocaleString() }}</span>
                      ລາຍການ, ລວມເປັນເງິນ
                      <span class="font-bold mx-1">{{
                        formatNumber(originalData.reduce((sum, v) => sum + v.txamt || 0, 0))
                      }}</span>
                      ກີບ
                    </div>
                  </div>
                  <div
                    class="grouped-data-status flex gap-2 flex-wrap mt-2"
                    v-if="Object.keys(groupedDataCount || {}).length > 0"
                  >
                    <div
                      v-for="(ta, i) in Object.keys(groupedDataCount || {})"
                      :key="i"
                      class="p-2 rounded-sm trello-shadow flex items-center gap-x-5 h-fit"
                    >
                      <div class="font-bold text-center">{{ ta }}</div>
                      <div class="flex gap-2 mx-auto">
                        <span class="font-bold rounded"
                          >{{ groupedDataCount[ta].count.toLocaleString() }} ລາຍການ
                        </span>
                      </div>
                      <div class="flex gap-2 mx-auto">
                        <span class="font-bold rounded"
                          >{{ formatNumber(groupedDataCount[ta].amount) }} ກີບ
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div class="compared-form w-fit mt-2">
                  <DynamicForm
                    ref="comparedFileFormRef"
                    @input-change="handleFormComparingFieldsChange"
                    :schema="telecomComparedFileFileDailyStandAloneSchema"
                    @submit="handleComparingPendingDataSubmit"
                    class="mt-0"
                    :fieldList="[comparedFileField.value.value]"
                    :dynamicFormLayoutAttrs="{
                      class: `mt-0 grid md-grid-cols-2 gap-y-4 lg-grid-cols-2 md:gap-4`,
                    }"
                  >
                    <template #btn-submit-2>
                      <div class="flex items-end h-full">
                        <button
                          label="Submit"
                          type="submit"
                          class="w-[120px] justify-center p-2 h-[35px] mt-auto flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
                        >
                          <Spinner01
                            v-if="isComparing"
                            :loader-attributes="{ class: `!w-[25px] !h-[25px]` }"
                          />
                          <template v-else>
                            <Icon
                              icon="mdi:search"
                              height="none"
                              :style="{ width: '20px', height: '20px' }"
                            />
                            <span class="ml-1">ທຽບຂໍ້ມູນ</span>
                          </template>
                        </button>
                      </div>
                    </template>
                  </DynamicForm>
                </div>
                <Popover ref="opMatched" id="popover-center">
                  <div class="popover-center-bg">
                    <div class="p-3 bg-white rounded-md amazon-shadow">
                      <TelecomComparedDaily
                        :data="activeComparingData?.value.value.matched_items.data || []"
                        :can-mark-as-refunded="false"
                      />
                    </div>
                  </div>
                </Popover>
                <Popover ref="opUnmatched" id="popover-center">
                  <div class="popover-center-bg">
                    <div class="p-3 bg-white rounded-md amazon-shadow">
                      <TelecomComparedDaily
                        :data="activeComparingData?.value.value.unmatched_items.data || []"
                        @after-refunding="(v) => handleMarkingAsRefunded(v)"
                        :can-mark-as-refunded="canMarkAsRefunded"
                      />
                    </div>
                  </div>
                </Popover>

                <div
                  v-if="activeComparingData.value.value.imported_item_length"
                  class="text-md max-w-[800px] mt-1"
                >
                  <div class="font-bold">
                    ລາຍການຈາກໄຟລ໌ທີ່ເລືອກ
                    {{ activeComparingData.value.value.imported_item_length }} ລາຍການ
                  </div>
                  <table class="popover-table">
                    <thead>
                      <tr>
                        <th class="w-[50%] !text-center">ລາຍລະອຽດ</th>
                        <th class="w-[40%] !text-center">ຈຳນວນ</th>
                        <th class="w-[10%] !text-center">ໂຫລດໄຟລ໌</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td>
                          <div class="flex items-center">
                            ຕົງຕາມໄຟລ໌
                            <span class="font-bold mx-[3px]">{{
                              activeComparingData.value.value.matched_items.data.length
                            }}</span>
                            ລາຍການ
                            <button
                              v-if="activeComparingData.value.value.matched_items.data.length"
                              class="ml-2 flex transition-all hover:scale-115 hover:text-green-600"
                              @click="previewActiveData($event, 1)"
                            >
                              <Icon
                                icon="mdi:eye"
                                class="transition"
                                height="none"
                                style="width: 24px; height: 24px"
                              >
                              </Icon>
                            </button>
                          </div>
                        </td>
                        <td class="!text-right">
                          <div>
                            <span class="font-bold"
                              >{{
                                formatNumber(
                                  activeComparingData.value.value.matched_items.data.reduce(
                                    (total, item) => total + item.txamt,
                                    0,
                                  ),
                                )
                              }}
                              LAK</span
                            >
                          </div>
                        </td>
                        <td class="!text-center">
                          <div class="w-full flex justify-center">
                            <button
                              v-if="activeComparingData.value.value.matched_items.data.length > 0"
                              class="p-1 rounded-full flex transition-all hover:scale-115 hover:text-green-700"
                              @click="
                                handleDownloadReconcile(
                                  activeComparingData.value.value.matched_items.data,
                                )
                              "
                            >
                              <Icon
                                icon="ri:file-excel-2-fill"
                                class="transition"
                                height="none"
                                style="width: 24px; height: 24px"
                              >
                              </Icon>
                            </button>
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td>
                          <div class="flex items-center">
                            ຍັງເຫຼືອ
                            <span class="font-bold mx-[3px]">{{
                              activeComparingData.value.value.unmatched_items.data.length
                            }}</span>
                            ລາຍການ
                            <button
                              v-if="activeComparingData.value.value.unmatched_items.data.length"
                              class="ml-2 flex transition-all hover:scale-115 hover:text-red-600"
                              @click="previewActiveData($event, 2)"
                            >
                              <Icon
                                icon="mdi:eye"
                                class="transition"
                                height="none"
                                style="width: 24px; height: 24px"
                              >
                              </Icon>
                            </button>
                          </div>
                        </td>
                        <td class="!text-right">
                          <div>
                            <span class="font-bold"
                              >{{
                                formatNumber(
                                  activeComparingData.value.value.unmatched_items.data.reduce(
                                    (total, item) => total + item.txamt,
                                    0,
                                  ),
                                )
                              }}
                              LAK</span
                            >
                          </div>
                        </td>

                        <td class="!text-center">
                          <div class="w-full flex justify-center">
                            <button
                              v-if="activeComparingData.value.value.unmatched_items.data.length > 0"
                              class="p-1 rounded-full flex transition-all hover:scale-115 hover:text-green-700"
                              @click="
                                handleDownloadReconcile(
                                  activeComparingData.value.value.unmatched_items.data,
                                )
                              "
                            >
                              <Icon
                                icon="ri:file-excel-2-fill"
                                class="transition"
                                height="none"
                                style="width: 24px; height: 24px"
                              >
                              </Icon>
                            </button>
                          </div>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
                <ConfirmPopper
                  :action="
                    () =>
                      (() =>
                        handleMarkingAsSuccessByFiles(
                          activeComparingData.value.value.matched_items.data,
                        ))()
                  "
                >
                  <template #default="{ onConfirm }">
                    <button
                      v-if="canMarkAsSuccess"
                      @click="onConfirm"
                      label="Submit"
                      type="submit"
                      class="mt-2 justify-center p-2 flex text-sm text-white bg-[var(--default-success)] rounded transition-all opacity-90 hover:opacity-100"
                    >
                      <Icon
                        icon="line-md:circle-to-confirm-circle-transition"
                        height="none"
                        :style="{ width: '20px', height: '20px' }"
                      />
                      <span class="ml-1"
                        >ຢືນຢັນ ຈຳນວນ
                        <span class="font-bold">{{
                          activeComparingData.value.value.matched_items.data.length
                        }}</span>
                        ເປັນລາຍການສຳເລັດ</span
                      >
                    </button>
                  </template>
                </ConfirmPopper>
              </div>

              <Divider />
            </template>
          </DataTable>
        </div>
      </div>
    </template>
  </PreLoad>
</template>
<style>
.compared-form .loader {
  background-color: white;
}
.popover-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}

.popover-table th {
  font-weight: bold;
}

.popover-table th,
.popover-table td {
  padding: 6px;
  vertical-align: middle;
  text-align: left;
  border: 1px solid #ddd;
}

.popover-table .mar .p-checkbox-checked.p-variant-filled .p-checkbox-box {
  border-color: var(--default-failed);
  background-color: var(--default-failed);
}

.popover-table .mar .p-checkbox-checked.p-variant-filled:hover .p-checkbox-box {
  border-color: var(--default-failed);
  background-color: var(--default-failed) !important;
}

.popover-table .mas .p-checkbox-checked.p-variant-filled .p-checkbox-box {
  border-color: var(--default-success);
  background-color: var(--default-success);
}

.popover-table .mas .p-checkbox-checked.p-variant-filled:hover .p-checkbox-box {
  border-color: var(--default-success);
  background-color: var(--default-success) !important;
}

#popover-center {
  width: 100%;
  height: 100%;
  display: flex;
  margin: 0 !important;
  border: 0 !important;
  background-color: rgba(0, 0, 0, 0.1) !important;
  transition: opacity 0.2s ease-in-out;
  justify-content: center;
  overflow: auto;
}

#popover-center .p-popover-content {
  margin: auto;
}

#popover-center::before,
#popover-center::after {
  content: unset !important;
}
</style>
