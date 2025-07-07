<script setup lang="tsx">
import { fetchPaginatedData, formatNumber } from "#imports";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import type Telecom from "@/interfaces/models/telecom.model";
import { useToast } from "@/lib/toast/useToast";
import { createdMenuSchema, updatedMenuSchema } from "@/schemas/menu.schema";
import type { DynamicField } from "@/types/field";
import { Icon } from "@iconify/vue";
import { createColumnHelper, type ColumnDef } from "@tanstack/vue-table";
import _ from "lodash";
import { storeToRefs } from "pinia";
import Checkbox from "primevue/checkbox";
import Divider from "primevue/divider";
import Breadcrumb from "~/components/Breadcrumb.vue";
import Null from "~/components/feature/Null.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { dateStr } from "~/constants/feature.constant";
import {
  telecomPaidType,
  telecomStatusDetail,
  type TelecomDetails,
} from "~/interfaces/models/telecom.model";
import { telecomSearchingRefundedDataSchema } from "~/schemas/telecom.schema";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { dynamicFilter, dynamicMultiSort } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { exportTableToExcelFromJson } from "~/utils/xlsx";

const screenWidth = window.innerWidth;

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = ref(true);

let worker: Worker | null = null;

const { addToast } = useToast();

const { $ppFetch, $nuxtSocket } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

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

const dataTableRef = ref<any>(null);

const rowSelection = computed(() =>
  Object.keys(dataTableRef.value?.rowSelection || {}).map((v) => parseInt(v)),
);

const telecomData = ref<Telecom[]>([]);
const telecomSummaryData = ref<Telecom>();

const { data: baseProviderSelectors, refresh: refreshRoleSelector } = useAsyncData(
  `roleSelectors`,
  () =>
    $ppFetch<Response<{ provider: string }[]>>(apiPath.telecom.getProviders, {
      onRefresh() {
        refreshRoleSelector();
      },
      ignoreResponseError: true,
    }),
);

const providerSelectors = computed(() => {
  return (
    baseProviderSelectors.value?.data?.map((r) => ({ id: r.provider, name: r.provider })) || []
  );
});

onMounted(() => {
  const storedTelecomPaidData = localStorage.getItem("telecom_paid_data");

  if (storedTelecomPaidData) {
    let parsedTelecomData = [];
    try {
      parsedTelecomData = JSON.parse(storedTelecomPaidData);
    } catch (e) {}
    telecomData.value = Array.isArray(parsedTelecomData) ? parsedTelecomData : [];
  }
});

onMounted(() => {
  const tspProvider = localStorage.getItem("tsp_provider");
  if (tspProvider) {
    let parsedTspProvider = "";
    try {
      parsedTspProvider = JSON.parse(tspProvider) || "";
    } catch (e) {}

    telecomProviderField.update("value", parsedTspProvider);
  }

  const tspDate = localStorage.getItem("tsp_date");
  if (tspDate) {
    let parsedTspDate: any[] = [];
    try {
      parsedTspDate = JSON.parse(tspDate) || [];
    } catch (e) {}
    if (
      parsedTspDate?.length &&
      parsedTspDate.length === 2 &&
      !isValidDate(parsedTspDate?.[0]) &&
      !isValidDate(parsedTspDate?.[1])
    ) {
    }
    telecomDateField.update("value", [new Date(parsedTspDate[0]), new Date(parsedTspDate[1])]);
  }

  const tspType = localStorage.getItem("tsp_type");
  if (tspType) {
    let parsedTspType = "";
    try {
      parsedTspType = JSON.parse(tspType) || "";
    } catch (e) {}

    telecomTypeField.update("value", parsedTspType);
  }
});

function sortData(v: Telecom[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "trxno", order: sorts?.["sort_by_trxno"] },
    { key: "txtime", order: sorts?.["sort_by_txtime"] },
    { key: "cusid", order: sorts?.["sort_by_cusid"] },
    { key: "custype", order: sorts?.["sort_by_account_no"] },
    { key: "txamt", order: sorts?.["sort_by_amount"] },
    { key: "fccref", order: sorts?.["sort_by_fccref"] },
    { key: "readable_status", order: sorts?.["sort_by_status"] },
    { key: "readable_remark", order: sorts?.["sort_by_remark"] },
    { key: "fee", order: sorts?.["sort_by_fee"] },
  ]);
}

function mutateData(v: Telecom[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.limit
      ? index + 1 + (dataTableFilters.value.current_page - 1) * dataTableFilters.value.limit
      : index + 1,
    readable_txtime: dayjs(value.txtime).format(dateStr.dateTime),
    readable_amount: formatNumber(value.txamt || 0),
    readable_fee: formatNumber(value.fee || 0),
    readable_status: message[value.status] || value.remark,
    readable_remark: message[value.remark] || value.remark,
  }));
}

const data = ref<Telecom[]>([]);
const originalData = ref<Telecom[]>([]);
const activeTelecomStatus = ref("");
const activeTelecomPhoneType = ref("");

const selectedData = computed(() => {
  return data.value.filter((_, index) => rowSelection.value.includes(index));
});

function globalFilter(data: Telecom[], inputValue: string) {
  return data.filter((v) => {
    return (
      v.trxno?.includes(inputValue) ||
      v.readable_txtime?.includes(inputValue) ||
      v.cusid?.includes(inputValue) ||
      v.custype?.includes(inputValue) ||
      v.fccref?.includes(inputValue) ||
      v.readable_status?.includes(inputValue) ||
      v.readable_remark?.includes(inputValue) ||
      v.fee?.toString()?.includes(inputValue) ||
      v.readable_fee?.toString()?.includes(inputValue) ||
      v.txamt?.toString()?.includes(inputValue) ||
      v.readable_amount?.includes(inputValue)
    );
  });
}

function filter(data: Telecom[]) {
  return dynamicFilter(data, [
    {
      name: "trxno",
      value: trxnoFilter.value.value.value,
      type: "string",
    },
    {
      name: "readable_txtime",
      value: txtimeFilter.value.value.value,
      type: "string",
    },
    {
      name: "account_no",
      value: accountNoFilter.value.value.value,
      type: "string",
    },
    {
      name: "readable_amount",
      value: amountFilter.value.value.value,
      type: "string",
    },
    {
      name: "fccref",
      value: fccrefFilter.value.value.value,
      type: "string",
    },
    {
      name: "readable_status",
      value: statusFilter.value.value.value,
      type: "string",
    },
    {
      name: "readable_remark",
      value: remarkFilter.value.value.value,
      type: "string",
    },
    {
      name: "fee",
      value: feeFilter.value.value.value,
      type: "string",
    },
  ]);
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

const mainColumns: ColumnDef<Telecom, any>[] = [
  columnHelper.accessor(
    (r, i) => getSerialNumber(i, dataTableFilters.value.current_page, dataTableFilters.value.limit),
    {
      enableResizing: false,
      id: "no",
      cell: (info) => info.getValue() || h(Null),
      header: () => "ລຳດັບ",
      footer: (props) => props.column.id,
    },
  ),
  columnHelper.accessor((row) => row.trxno, {
    id: "trxno",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເລກລາຍການ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.readable_txtime, {
    id: "txtime",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ວັນທີບັນທຶກ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.cusid, {
    id: "cusid",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເບີໂທ / ເລກສັນຍາ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.custype, {
    id: "account_no",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເລກບັນຊີ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.readable_amount, {
    id: "readable_amount",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ຈຳນວນເງິນ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.fccref, {
    id: "fccref",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເລກບິນ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.readable_status, {
    id: "status",
    cell: (info) =>
      h(
        "span",
        {
          style: {
            backgroundColor: telecomStatusDetail.find((v) =>
              info.row.original.status.toLowerCase().includes(v.status.toLowerCase()),
            )?.color,
            padding: "4px 6px",
            color: "white",
          },
        },
        info.getValue(),
      ),
    header: () => "ສະຖານະ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),

  columnHelper.accessor((row) => row.readable_remark, {
    id: "remark",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ໝາຍເຫດ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.readable_fee, {
    id: "fee",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ຄ່າທຳນຽມ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
];

const telecomColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  telecomColumns.value = [...(rowStatus.value === "found" ? [selectColumn] : []), ...mainColumns];
});

const trxnoFilter = useRefRef<DynamicField>({
  name: "filter_by_trxno",
  type: "string",
  label: "ເລກລາຍການ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const txtimeFilter = useRefRef<DynamicField>({
  name: "filter_by_txtime",
  type: "string",
  label: "ວັນທີບັນທຶກ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const cusidFilter = useRefRef<DynamicField>({
  name: "filter_by_cusid",
  type: "string",
  label: "ເບີໂທ / ເລກສັນຍາ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const accountNoFilter = useRefRef<DynamicField>({
  name: "filter_by_account_no",
  type: "string",
  label: "ເລກບັນຊີ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const amountFilter = useRefRef<DynamicField>({
  name: "filter_by_amount",
  type: "string",
  label: "ຈຳນວນເງິນ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const fccrefFilter = useRefRef<DynamicField>({
  name: "filter_by_fccref",
  type: "string",
  label: "ເລກບິນ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const statusFilter = useRefRef<DynamicField>({
  name: "filter_by_status",
  type: "string",
  label: "ສະຖານະ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const remarkFilter = useRefRef<DynamicField>({
  name: "filter_by_remark",
  type: "string",
  label: "ໝາຍເຫດ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const feeFilter = useRefRef<DynamicField>({
  name: "filter_by_fee",
  type: "string",
  label: "ຄ່າທຳນຽມ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

function handleResetFieldFilters() {
  trxnoFilter.reset();
  txtimeFilter.reset();
  cusidFilter.reset();
  accountNoFilter.reset();
  amountFilter.reset();
  fccrefFilter.reset();
  statusFilter.reset();
  remarkFilter.reset();
  feeFilter.reset();
}

const noSortField = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "no",
  value: "",
});

const trxnoSortField = useRefRef<DynamicField>({
  id: "trxno",
  name: "sort_by_trxno",
  type: "sort",
  label: "trxno",
  value: "",
});

const txtimeSortField = useRefRef<DynamicField>({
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
  id: "account_no",
  name: "sort_by_account_no",
  type: "sort",
  label: "account_no",
  value: "",
});

const amountSortField = useRefRef<DynamicField>({
  id: "readable_amount",
  name: "sort_by_amount",
  type: "sort",
  label: "amount",
  value: "",
});

const fccrefSortField = useRefRef<DynamicField>({
  id: "fccref",
  name: "sort_by_fccref",
  type: "sort",
  label: "fccref",
  value: "",
});

const statusSortField = useRefRef<DynamicField>({
  id: "status",
  name: "sort_by_status",
  type: "sort",
  label: "status",
  value: "",
});

const remarkSortField = useRefRef<DynamicField>({
  id: "remark",
  name: "sort_by_remark",
  type: "sort",
  label: "remark",
  value: "",
});

const feeSortField = useRefRef<DynamicField>({
  id: "fee",
  name: "sort_by_fee",
  type: "sort",
  label: "fee",
  value: "",
});

function fullOptionFilter(data: Telecom[]) {
  return fetchPaginatedData(
    sortData(data || [], {
      sort_by_no: noSortField.value.value.value,
      sort_by_trxno: trxnoSortField.value.value.value,
      sort_by_txtime: txtimeSortField.value.value.value,
      sort_by_cusid: cusidSortField.value.value.value,
      sort_by_account_no: custypeSortField.value.value.value,
      sort_by_amount: amountSortField.value.value.value,
      sort_by_fccref: fccrefSortField.value.value.value,
      sort_by_status: statusSortField.value.value.value,
      sort_by_remark: remarkSortField.value.value.value,
      sort_by_fee: feeSortField.value.value.value,
    }),
    dataTableFilters.value.current_page,
    dataTableFilters.value.limit,
  ).data;
}

watch(
  () => telecomData.value,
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
);

function handleResetSortFields() {
  noSortField.reset();
  trxnoSortField.reset();
  txtimeSortField.reset();
  cusidSortField.reset();
  custypeSortField.reset();
  amountSortField.reset();
  fccrefSortField.reset();
  statusSortField.reset();
  remarkSortField.reset();
  feeSortField.reset();
}

function handleFieldFilterChange(e: any) {
  trxnoFilter.update("value", e.value, e.name);
  txtimeFilter.update("value", e.value, e.name);
  cusidFilter.update("value", e.value, e.name);
  accountNoFilter.update("value", e.value, e.name);
  amountFilter.update("value", e.value, e.name);
  fccrefFilter.update("value", e.value, e.name);
  statusFilter.update("value", e.value, e.name);
  remarkFilter.update("value", e.value, e.name);
  feeFilter.update("value", e.value, e.name);
}

function handleGlobalSearchSubmit() {
  const filterGlobalValue = dataTableFilters.value?.filter_global || "";
  updateDataTableFilters("current_page", 1);
  updateDataTableFilters("offset", undefined);

  updateDataTableFilters("filter_global", filterGlobalValue);

  const filteredOriginalData = globalFilter(filter(originalData.value), filterGlobalValue);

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
  noSortField.update("value", e.value, e.name);
  trxnoSortField.update("value", e.value, e.name);
  txtimeSortField.update("value", e.value, e.name);
  cusidSortField.update("value", e.value, e.name);
  custypeSortField.update("value", e.value, e.name);
  amountSortField.update("value", e.value, e.name);
  fccrefSortField.update("value", e.value, e.name);
  statusSortField.update("value", e.value, e.name);
  remarkSortField.update("value", e.value, e.name);
  feeSortField.update("value", e.value, e.name);
}

function handleFilterSubmit(e: any) {
  updateDataTableFilters("current_page", 1);
  updateDataTableFilters("offset", undefined);

  const filteredData = globalFilter(
    filter(originalData.value),
    dataTableFilters.value.filter_global || "",
  );

  data.value = fullOptionFilter(filteredData);
  dataLength.value = filteredData.length;

  if (data.value.length > 0) {
    rowStatus.value = "found";
  } else {
    rowStatus.value = "not found";
  }
}

function handleSortSubmit(e: any) {
  data.value = fetchPaginatedData(
    sortData(
      globalFilter(filter(originalData.value), dataTableFilters.value.filter_global || ""),
      e,
    ),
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
    globalFilter(filter(originalData.value), dataTableFilters.value.filter_global || ""),
  );
}

function handlePaginationChange(e: any) {
  updateDataTableFilters("current_page", e);
  updateDataTableFilters("offset", (e - 1) * (dataTableFilters.value.limit || 0));
  data.value = fullOptionFilter(
    globalFilter(filter(originalData.value), dataTableFilters.value.filter_global || ""),
  );
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const telecomProviderField = useRefRef<DynamicField>({
  name: "telecom_provider",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

watch(
  () => providerSelectors.value,
  (v) => {
    telecomProviderField.update("options", v);
  },
);

const telecomDateField = useRefRef<DynamicField>({
  name: "telecom_date",
  type: "date",
  label: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
  value: null,
  inputAttributes: {
    dateFormat: "dd/mm/yy",
    selectionMode: "range",
    placeholder: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
    class: "h-[35px]",
  },
});

const telecomTypeField = useRefRef<DynamicField>({
  name: "telecom_type",
  type: "radio",
  label: "ເລືອກປະເພດລາຍການ",
  value: "",
  options: telecomPaidType,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    selectionMode: "range",
    placeholder: "ເລືອກປະເພດລາຍການ",
  },
});

const idActiveUpdated = ref();

function handleFormSearchingTelecomDataFieldsChange(e: any) {
  if (e.isNull === undefined) {
    telecomProviderField.update("value", e.value, e.name);
    telecomDateField.update("value", e.value, e.name);
    telecomTypeField.update("value", e.value, e.name);
  } else {
  }
}

function handleFormFieldsChange(e: any) {}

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
      _.pick(obj, [
        "i",
        "trxno",
        "txtime",
        "cusid",
        "custype",
        "txamt",
        "fccref",
        "status",
        "remark",
        "fee",
      ]),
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
    [
      "ລຳດັບ",
      "ເລກລາຍການ",
      "ວັນທີບັນທຶກ",
      "ເບີໂທ/ລະຫັດລູກຄ້າ",
      "ເລກບັນຊີ",
      "ຈຳນວນເງິນ",
      "ເລກບິນ",
      "ສະຖານະ",
      "ໝາຍເຫດ",
      "ຄ່າທຳນຽມ",
    ],
  ]);
}

async function handleSearchTelecomPaidDataSubmit(e: any) {
  localStorage.setItem("tsp_provider", JSON.stringify(e.telecom_provider));
  localStorage.setItem("tsp_date", JSON.stringify(e.telecom_date));
  localStorage.setItem("tsp_type", JSON.stringify(e.telecom_type));

  rowStatus.value = "loading";
  dataLength.value = 0;
  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("current_page", 1);
  dataTableRef.value?.table?.resetRowSelection();
  const telecomDate =
    e.telecom_date && e.telecom_date.length === 2
      ? [
          dayjs(e.telecom_date[0]).utc(true).format("YYYY-MM-DD"),
          dayjs(e.telecom_date[1]).utc(true).format("YYYY-MM-DD"),
        ]
      : "";
  try {
    const res = await $ppFetch<Response<TelecomDetails>>(apiPath.telecom.getPaid, {
      ignoreResponseError: true,
      method: "POST",
      body: {
        start_date: telecomDate ? telecomDate[0] : undefined,
        end_date: telecomDate ? telecomDate[1] : undefined,
        provider_code: e.telecom_provider.id || undefined,
        type: e.telecom_type || undefined,
      },
    });

    activeTelecomStatus.value = e.telecom_status;
    activeTelecomPhoneType.value = e.telecom_type;

    if (res.status === 200) {
      telecomData.value = res.data?.body || [];
      localStorage.setItem("telecom_paid_data", JSON.stringify(res.data?.body || []));
    } else {
      addToast(JSON.stringify(res.errors), "error");
      rowStatus.value = "not found";
    }
  } finally {
  }
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ຄົ້ນຫາລະອຽດຕາມເຄືອຂ່າຍ", url: "/telecom-uploaded-files" },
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

const groupedDataCount = computed(() => {
  const result = sortGroupedDataCount(
    originalData.value.reduce((acc: any, item) => {
      if (message[item.phone_type]) {
        if (!acc[message[item.phone_type]]) {
          acc[message[item.phone_type]] = {};
        }

        if (message[item.remark]) {
          acc[message[item.phone_type]][message[item.remark]] = {
            count: (acc[message[item.phone_type]][message[item.remark]]?.count || 0) + 1,
            color: telecomStatusDetail.find((v) =>
              item.status.toLowerCase().includes(v.status.toLowerCase()),
            )?.color,
          };
        } else {
          acc[message[item.phone_type]]["ອື່ນໆ"] = {
            count: (acc[message[item.phone_type]]["ອື່ນໆ"]?.count || 0) + 1,
            color: "",
          };
        }
      }

      return acc;
    }, {}),
  );
  return result;
});
</script>

<template>
  <PreLoad>
    <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
    <template v-else>
      <div class="management-breadcrumb mb-4">
        <Breadcrumb :breadcrumbList />
      </div>
      <div class="flex flex-col gap-y-4 overflow-auto">
        <div class="rounded-md border border-solid border-[#d8d8d8] grid p-2">
          <div class="form w-fit">
            <DynamicForm
              @input-change="handleFormSearchingTelecomDataFieldsChange"
              :schema="telecomSearchingRefundedDataSchema"
              @submit="handleSearchTelecomPaidDataSubmit"
              class="mt-0"
              :fieldList="[
                telecomProviderField.value.value,
                telecomDateField.value.value,
                telecomTypeField.value.value,
              ]"
              :dynamicFormLayoutAttrs="{
                class: `mt-0 grid md-grid-cols-2 gap-y-4 lg-grid-cols-2 md:gap-4`,
              }"
            >
              <template #btn-submit>
                <button
                  label="Submit"
                  type="submit"
                  class="w-[120px] justify-center p-2 mt-4 flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
                >
                  <Icon
                    icon="mdi:search"
                    height="none"
                    :style="{ width: '20px', height: '20px' }"
                  />
                  <span class="ml-1">ກວດຂໍ້ມູນ</span>
                </button>
              </template>
            </DynamicForm>
          </div>
        </div>
        <div class="overflow-auto grid">
          <DataTable
            ref="dataTableRef"
            sort-mode="attached"
            id="tsd-management"
            create-form-title="ເພີ່ມຂໍ້ມູນ"
            update-form-title="ອັບເດດຂໍ້ມູນ"
            :rows="data"
            :rowStatus
            :columns="telecomColumns"
            :totalCount="dataLength.toString()"
            v-model:globalSearch="dataTableFilters.filter_global"
            @globalSearchSubmit="handleGlobalSearchSubmit"
            :fieldsFilter="[
              trxnoFilter.value.value,
              txtimeFilter.value.value,
              cusidFilter.value.value,
              accountNoFilter.value.value,
              amountFilter.value.value,
              fccrefFilter.value.value,
              statusFilter.value.value,
              remarkFilter.value.value,
              feeFilter.value.value,
            ]"
            :filterDialog="{
              dynamicFormLayoutAttrs: {
                class: 'grid grid-cols-3 gap-y-2 md-grid-cols-3 md:gap-2',
              },
              attributes: {
                class: 'w-[40rem]',
              },
            }"
            :fieldsSort="[
              noSortField.value.value,
              trxnoSortField.value.value,
              txtimeSortField.value.value,
              cusidSortField.value.value,
              custypeSortField.value.value,
              amountSortField.value.value,
              fccrefSortField.value.value,
              statusSortField.value.value,
              remarkSortField.value.value,
              feeSortField.value.value,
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
            disabled-deleting
            disabled-action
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
                      <td class="text-right font-bold">{{ selectedData.length }}</td>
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
            <template
              #panel-under-global-search
              v-if="rowStatus !== 'loading' && originalData.length > 0"
            >
              <div class="flex flex-col text-[#4c5c79] mt-3">
                <div class="text-xl underline">
                  ຜູ້ໃຫ້ບໍລິການ
                  <span class="font-bold">{{ telecomProviderField.value.value.value?.name }}</span>
                </div>
                <div class="text-xl">
                  ລາຍການເຄື່ອນໄຫວລະຫວ່າງວັນທີ
                  <span class="font-bold">{{
                    dayjs(telecomDateField.value.value.value?.[0]).utc(true).format("DD/MM/YYYY")
                  }}</span>
                  ຫາ
                  <span class="font-bold">{{
                    dayjs(telecomDateField.value.value.value?.[1]).utc(true).format("DD/MM/YYYY")
                  }}</span>
                </div>
                <div class="flex items-center h-[35px] text-xl">
                  ລວມ
                  <span class="font-bold mx-1">{{ originalData.length.toLocaleString() }}</span>
                  ລາຍການ, ລວມເປັນເງິນ
                  <span class="font-bold mx-1">{{
                    formatNumber(originalData.reduce((sum, v) => sum + Number(v.txamt) || 0, 0))
                  }}</span>
                  ກີບ
                </div>
              </div>
              <div class="grouped-data-status flex gap-2 flex-wrap mt-2">
                <div
                  v-for="(ta, i) in Object.keys(groupedDataCount || {})"
                  :key="i"
                  class="p-2 rounded-sm trello-shadow flex flex-col"
                >
                  <div class="font-bold text-center">{{ ta }}</div>
                  <div class="flex gap-2 mt-2">
                    <div
                      v-for="(ga, i) in Object.keys(groupedDataCount[ta] || {})"
                      :key="i"
                      class="py-1 px-2 rounded-sm trello-shadow flex items-center"
                    >
                      <span>{{ ga }}</span>
                      <span
                        class="p-0.1 px-1 ml-2 font-bold text-white rounded"
                        :style="{
                          backgroundColor: groupedDataCount[ta][ga]?.color || '#8D8D8D',
                        }"
                        >{{ groupedDataCount[ta][ga].count.toLocaleString() }}</span
                      >
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </DataTable>
        </div>
      </div>
    </template>
  </PreLoad>
</template>
