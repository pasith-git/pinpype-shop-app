<script setup lang="tsx">
import { fetchPaginatedData, formatNumber } from "#imports";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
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
import {
  telecomProviders,
  telecomRefundedType,
  telecomStatus,
  telecomStatusDetail,
  telecomType,
  type TelecomDetails,
} from "~/interfaces/models/telecom.model";
import {
  telecomSearchingDataSchema,
  telecomSearchingRefundedDataSchema,
} from "~/schemas/telecom.schema";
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

onMounted(() => {
  const storedTelecomRefundedData = localStorage.getItem("telecom_refunded_data");
  const storedTelecomRefundedSummaryData = localStorage.getItem("telecom_refunded_summary_data");

  if (storedTelecomRefundedData) {
    let parsedTelecomData = [];
    try {
      parsedTelecomData = JSON.parse(storedTelecomRefundedData);
    } catch (e) {}
    telecomData.value = Array.isArray(parsedTelecomData) ? parsedTelecomData : [];
  }

  if (storedTelecomRefundedSummaryData) {
    let parsedTelecomSummaryData;
    try {
      parsedTelecomSummaryData = JSON.parse(storedTelecomRefundedSummaryData);
    } catch (e) {}
    telecomSummaryData.value = parsedTelecomSummaryData;
  }
});

onMounted(() => {
  const tsrProvider = localStorage.getItem("tsr_provider");
  if (tsrProvider) {
    let parsedTsrProvider = "";
    try {
      parsedTsrProvider = JSON.parse(tsrProvider) || "";
    } catch (e) {}

    telecomProviderField.update("value", parsedTsrProvider);
  }

  const tsrDate = localStorage.getItem("tsr_date");
  if (tsrDate) {
    let parsedTsrDate: any[] = [];
    try {
      parsedTsrDate = JSON.parse(tsrDate) || [];
    } catch (e) {}
    if (
      parsedTsrDate?.length &&
      parsedTsrDate.length === 2 &&
      !isValidDate(parsedTsrDate?.[0]) &&
      !isValidDate(parsedTsrDate?.[1])
    ) {
    }
    telecomDateField.update("value", [new Date(parsedTsrDate[0]), new Date(parsedTsrDate[1])]);
  }

  const tsrType = localStorage.getItem("tsr_type");
  if (tsrType) {
    let parsedTsrType = "";
    try {
      parsedTsrType = JSON.parse(tsrType) || "";
    } catch (e) {}

    telecomTypeField.update("value", parsedTsrType);
  }
});

function sortData(v: Telecom[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "bill_no", order: sorts?.["sort_by_bill_no"] },
    { key: "payment_date", order: sorts?.["sort_by_payment_date"] },
    { key: "payment_type", order: sorts?.["sort_by_payment_type"] },
    { key: "phone_no", order: sorts?.["sort_by_phone_no"] },
    { key: "amount", order: sorts?.["sort_by_amount"] },
    { key: "statement_no", order: sorts?.["sort_by_statement_no"] },
    { key: "refund_no", order: sorts?.["sort_by_refund_no"] },
    { key: "description", order: sorts?.["sort_by_description"] },
    { key: "provider", order: sorts?.["sort_by_provider"] },
  ]);
}

function mutateData(v: Telecom[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.limit
      ? index + 1 + (dataTableFilters.value.current_page - 1) * dataTableFilters.value.limit
      : index + 1,
    readable_amount: formatNumber(value.amount || 0),
    amount: Number(value.amount || 0),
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
      v.bill_no?.includes(inputValue) ||
      v.payment_date?.includes(inputValue) ||
      v.payment_type?.includes(inputValue) ||
      v.payment_type?.includes(inputValue) ||
      v.phone_no?.includes(inputValue) ||
      v.amount?.toString()?.includes(inputValue) ||
      v.readable_amount?.toString()?.includes(inputValue) ||
      v.statement_no?.includes(inputValue) ||
      v.refund_no?.includes(inputValue) ||
      v.description?.toString()?.includes(inputValue) ||
      v.provider?.includes(inputValue)
    );
  });
}

function filter(data: Telecom[]) {
  return dynamicFilter(data, [
    {
      name: "bill_no",
      value: billNoFilter.value.value.value,
      type: "string",
    },
    {
      name: "payment_date",
      value: paymentDateFilter.value.value.value,
      type: "string",
    },
    {
      name: "payment_type",
      value: paymentTypeFilter.value.value.value,
      type: "string",
    },
    {
      name: "phone_no",
      value: phoneNoFilter.value.value.value,
      type: "string",
    },

    {
      name: "readable_amount",
      value: amountFilter.value.value.value,
      type: "string",
    },
    {
      name: "account_no",
      value: accountNoFilter.value.value.value,
      type: "string",
    },
    {
      name: "statement_no",
      value: statementNoFilter.value.value.value,
      type: "string",
    },
    {
      name: "refund_no",
      value: refundNoFilter.value.value.value,
      type: "string",
    },
    {
      name: "description",
      value: descriptionFilter.value.value.value,
      type: "string",
    },
    {
      name: "provider",
      value: providerFilter.value.value.value,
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
  columnHelper.accessor((row) => row.bill_no, {
    id: "bill_no",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເລກລາຍການ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.payment_date, {
    id: "payment_date",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ວັນທີບັນທຶກ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.payment_type, {
    id: "payment_type",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ປະເພດເບີໂທ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.phone_no, {
    id: "phone_no",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເບີໂທ / ເລກສັນຍາ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.readable_amount, {
    id: "amount",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ຈຳນວນເງິນ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.account_no, {
    id: "account_no",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເລກບັນຊີ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.statement_no, {
    id: "statement_no",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເລກບິນ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.refund_no, {
    id: "refund_no",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເລກລີເວີດ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.description, {
    id: "description",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ລາຍລະອຽດ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
  columnHelper.accessor((row) => row.provider, {
    id: "provider",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ຜູ້ໃຫ້ບໍລິການ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.1,
  }),
];

const telecomColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  telecomColumns.value = [...(rowStatus.value === "found" ? [selectColumn] : []), ...mainColumns];
});

const billNoFilter = useRefRef<DynamicField>({
  name: "filter_by_bill_no",
  type: "string",
  label: "ເລກລາຍການ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const paymentDateFilter = useRefRef<DynamicField>({
  name: "filter_by_payment_date",
  type: "string",
  label: "ວັນທີບັນທຶກ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const paymentTypeFilter = useRefRef<DynamicField>({
  name: "filter_by_payment_type",
  type: "string",
  label: "ປະເພດເບີໂທ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const phoneNoFilter = useRefRef<DynamicField>({
  name: "filter_by_phone_no",
  type: "string",
  label: "ເບີໂທ / ເລກສັນຍາ",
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

const statementNoFilter = useRefRef<DynamicField>({
  name: "filter_by_statement_no",
  type: "string",
  label: "ເລກບິນ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const refundNoFilter = useRefRef<DynamicField>({
  name: "filter_by_refund_no",
  type: "string",
  label: "ເລກລີເວີດ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const descriptionFilter = useRefRef<DynamicField>({
  name: "filter_by_description",
  type: "string",
  label: "ລາຍລະອຽດ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const providerFilter = useRefRef<DynamicField>({
  name: "filter_by_provider",
  type: "string",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

function handleResetFieldFilters() {
  billNoFilter.reset();
  paymentDateFilter.reset();
  paymentTypeFilter.reset();
  phoneNoFilter.reset();
  amountFilter.reset();
  accountNoFilter.reset();
  statementNoFilter.reset();
  refundNoFilter.reset();
  descriptionFilter.reset();
  providerFilter.reset();
}

const noSortField = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "no",
  value: "",
});

const billNoSortField = useRefRef<DynamicField>({
  id: "bill_no",
  name: "sort_by_bill_no",
  type: "sort",
  label: "bill_no",
  value: "",
});

const paymentDateSortField = useRefRef<DynamicField>({
  id: "payment_date",
  name: "sort_by_payment_date",
  type: "sort",
  label: "payment_date",
  value: "",
});

const paymentTypeSortField = useRefRef<DynamicField>({
  id: "payment_type",
  name: "sort_by_payment_type",
  type: "sort",
  label: "payment_type",
  value: "",
});

const phoneNoSortField = useRefRef<DynamicField>({
  id: "phone_no",
  name: "sort_by_phone_no",
  type: "sort",
  label: "phone_no",
  value: "",
});

const amountSortField = useRefRef<DynamicField>({
  id: "amount",
  name: "sort_by_amount",
  type: "sort",
  label: "amount",
  value: "",
});

const accountNoSortField = useRefRef<DynamicField>({
  id: "account_no",
  name: "sort_by_account_no",
  type: "sort",
  label: "account_no",
  value: "",
});

const statementNoSortField = useRefRef<DynamicField>({
  id: "statement_no",
  name: "sort_by_statement_no",
  type: "sort",
  label: "statement_no",
  value: "",
});

const refundNoSortField = useRefRef<DynamicField>({
  id: "refund_no",
  name: "sort_by_refund_no",
  type: "sort",
  label: "refund_no",
  value: "",
});

const descriptionSortField = useRefRef<DynamicField>({
  id: "description",
  name: "sort_by_description",
  type: "sort",
  label: "description",
  value: "",
});

const providerSortField = useRefRef<DynamicField>({
  id: "provider",
  name: "sort_by_provider",
  type: "sort",
  label: "provider",
  value: "",
});

function fullOptionFilter(data: Telecom[]) {
  return fetchPaginatedData(
    sortData(data || [], {
      sort_by_no: noSortField.value.value.value,
      sort_by_bill_no: billNoSortField.value.value.value,
      sort_by_payment_date: paymentDateSortField.value.value.value,
      sort_by_payment_type: paymentTypeSortField.value.value.value,
      sort_by_phone_no: phoneNoSortField.value.value.value,
      sort_by_amount: phoneNoSortField.value.value.value,
      sort_by_account_no: accountNoSortField.value.value.value,
      sort_by_statement_no: statementNoSortField.value.value.value,
      sort_by_refund_no: refundNoSortField.value.value.value,
      sort_by_description: descriptionSortField.value.value.value,
      sort_by_provider: providerSortField.value.value.value,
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
  billNoSortField.reset();
  paymentDateSortField.reset();
  paymentDateSortField.reset();
  phoneNoSortField.reset();
  amountSortField.reset();
  accountNoSortField.reset();
  statementNoSortField.reset();
  refundNoSortField.reset();
  descriptionSortField.reset();
  providerSortField.reset();
}

function handleFieldFilterChange(e: any) {
  billNoFilter.update("value", e.value, e.name);
  paymentDateFilter.update("value", e.value, e.name);
  paymentTypeFilter.update("value", e.value, e.name);
  phoneNoFilter.update("value", e.value, e.name);
  amountFilter.update("value", e.value, e.name);
  accountNoFilter.update("value", e.value, e.name);
  statementNoFilter.update("value", e.value, e.name);
  refundNoFilter.update("value", e.value, e.name);
  descriptionFilter.update("value", e.value, e.name);
  providerFilter.update("value", e.value, e.name);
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
  billNoSortField.update("value", e.value, e.name);
  paymentDateSortField.update("value", e.value, e.name);
  paymentTypeSortField.update("value", e.value, e.name);
  phoneNoSortField.update("value", e.value, e.name);
  amountSortField.update("value", e.value, e.name);
  accountNoSortField.update("value", e.value, e.name);
  statementNoSortField.update("value", e.value, e.name);
  refundNoSortField.update("value", e.value, e.name);
  descriptionSortField.update("value", e.value, e.name);
  providerSortField.update("value", e.value, e.name);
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
  options: telecomProviders,
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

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
  options: telecomRefundedType,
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
        "bill_no",
        "payment_date",
        "payment_type",
        "phone_no",
        "amount",
        "account_no",
        "statement_no",
        "refund_no",
        "description",
        "provider",
      ]),
  );

  const firstDate = inputData[0].payment_date;
  const isSameDate = inputData.every(
    (row) =>
      dayjs(firstDate, "M/D/YYYY H:m:s").format("DD/MM/YYYY") ===
      dayjs(row.payment_date, "M/D/YYYY H:m:s").format("DD/MM/YYYY"),
  );

  const sortedDates = inputData.sort(
    (a, b) => new Date(a.payment_date).getTime() - new Date(b.payment_date).getTime(),
  );

  const startDate = dayjs(sortedDates[0].payment_date, "M/D/YYYY H:m:s").format("YYYYMMDD");
  const endDate = dayjs(sortedDates[sortedDates.length - 1].payment_date, "M/D/YYYY H:m:s").format(
    "YYYYMMDD",
  );

  let excelName = `${telecomProviderField.value.value.value.name.toUpperCase()}_${isSameDate ? dayjs(firstDate, "M/D/YYYY H:m:s").format("YYYYMMDD") : `${startDate}-${endDate}`}`;

  exportTableToExcelFromJson(result, excelName, [
    [
      "ລຳດັບ",
      "ເລກລາຍການ",
      "ວັນທີບັນທຶກ",
      "ປະເພດເບີໂທ",
      "ເບີໂທ / ເລກສັນຍາ",
      "ຈຳນວນເງິນ",
      "ເລກບັນຊີ",
      "ເລກບິນ",
      "ເລກລີເວີດ",
      "ລາຍລະອຽດ",
      "ຜູ້ໃຫ້ບໍລິການ",
    ],
  ]);
}

async function handleSearchTelecomRefundedDataSubmit(e: any) {
  localStorage.setItem("tsr_provider", JSON.stringify(e.telecom_provider));
  localStorage.setItem("tsr_date", JSON.stringify(e.telecom_date));
  localStorage.setItem("tsr_type", JSON.stringify(e.telecom_type));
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
    const res = await $ppFetch<Response<TelecomDetails>>(apiPath.telecom.getRefunded, {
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
      telecomData.value = res.data.data || [];
      telecomSummaryData.value = res.data.summary;
      localStorage.setItem("telecom_refunded_data", JSON.stringify(res.data.data || []));
      localStorage.setItem("telecom_refunded_summary_data", JSON.stringify(res.data.summary));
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
              @submit="handleSearchTelecomRefundedDataSubmit"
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
              billNoFilter.value.value,
              paymentDateFilter.value.value,
              paymentTypeFilter.value.value,
              phoneNoFilter.value.value,
              amountFilter.value.value,
              accountNoFilter.value.value,
              statementNoFilter.value.value,
              refundNoFilter.value.value,
              descriptionFilter.value.value,
              providerFilter.value.value,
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
              billNoSortField.value.value,
              paymentDateSortField.value.value,
              paymentTypeSortField.value.value,
              phoneNoSortField.value.value,
              amountSortField.value.value,
              accountNoSortField.value.value,
              statementNoSortField.value.value,
              refundNoSortField.value.value,
              descriptionSortField.value.value,
              providerSortField.value.value,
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
                            originalData.reduce((sum, v) => sum + Number(v.amount) || 0, 0),
                          )
                        }}
                      </td>
                    </tr>
                    <tr>
                      <td class="font-bold">ຈຳນວນເງິນຈາກລາຍການທີ່ເລືອກ</td>
                      <td class="text-right font-bold">
                        {{
                          formatNumber(
                            selectedData.reduce((sum, v) => sum + Number(v.amount) || 0, 0),
                          )
                        }}
                      </td>
                    </tr>
                    <tr>
                      <td>ຫັກລົບ</td>
                      <td class="text-right">
                        {{
                          formatNumber(
                            originalData.reduce((sum, v) => sum + Number(v.amount) || 0, 0) -
                              selectedData.reduce((sum, v) => sum + Number(v.amount) || 0, 0),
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
                    formatNumber(originalData.reduce((sum, v) => sum + Number(v.amount) || 0, 0))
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
