<script setup lang="tsx">
import Null from "@/components/feature/Null.vue";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiBpFileUploadUrl, apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs, { filterBetweenDates } from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createdMenuSchema, updatedMenuSchema } from "@/schemas/modificationDocument.schema";
import type { DynamicField } from "@/types/field";
import { createColumnHelper } from "@tanstack/vue-table";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import type Branch from "~/interfaces/models/branch.model";
import type ModificationDocument from "~/interfaces/models/modificationDocument.model";
import {
  generateModificationDocumentReadableStatus,
  modificationDocumentAdjustOptions,
  modificationDocumentStatus,
} from "~/interfaces/models/modificationDocument.model";
import { RoleSystem } from "~/interfaces/models/role.model";
import { authToken, fetchJwtToken } from "~/plugins/ofetch";
import { usePreAuthStore } from "~/store/preAuth";
import { dynamicMultiSort } from "~/utils/array";
import { fetchPaginatedData } from "~/utils/data";
import { generateBreadcrumb } from "~/utils/feature";
import { openNewTab } from "~/utils/file";
import { hasAtLeastOnePermissionOrRole } from "~/utils/permission";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import ModificationApprovalDialog from "~/views/ModificationApprovalDialog.vue";

const preAuthStore = usePreAuthStore();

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

const { $bpFetch } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const globalSearch = ref("");

const {
  nonUndefinedValue: dataTableFilters,
  update: updateDataTableFilters,
  reset: resetDateTableFilters,
} = useRefRef<{ [key: string]: any }>({
  name: "data_filters",
  currentPage: 1,
  globalSearch: "",
  limit: 25,
  filter_equal_by_status: "ALL",
});

const rowStatus = ref<RowStatus>("idle");

const totalCountMenus = ref("");

const {
  data: modificationDocumentData,
  status,
  execute: modificationDocumentExecute,
  refresh: modificationDocumentRefresh,
} = useAsyncData(`mdData:${dataTableFilters.value}`, () =>
  $bpFetch<ModificationDocument[]>(
    apiPath.modificationDocument.getAll +
      `${dataTableFilters.value.filter_equal_by_status ? "/" + dataTableFilters.value.filter_equal_by_status : "/" + "ALL"}`,
    {
      query: dataTableFilters.value,
      onRequest() {
        rowStatus.value = "loading";
      },
      onResponse(context: any) {
        isRoleAllowed.value = true;
        const xTotalLength = ((context.response._data || []) as any[]).length;

        totalCountMenus.value = xTotalLength !== 0 ? xTotalLength.toString() || "" : "";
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
        modificationDocumentRefresh();
      },
    },
  ),
);

const { data: baseProviderGroupSelectors } = useAsyncData(`providerGroupSelectors`, () =>
  $bpFetch<string[]>(apiPath.providerGroup.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const providerGroupSelectors = computed(() => {
  return (baseProviderGroupSelectors.value || []).map((v) => {
    return {
      id: v,
      name: v,
    };
  });
});

const providerCodeFromSelectedProviderGroup = ref<string | null>(null);

const { data: providerCodeSelectors, refresh: providerCodeSelectorsRefresh } = useAsyncData(
  `providerCodeSelectors${providerCodeFromSelectedProviderGroup}`,
  () =>
    $bpFetch<string[]>(
      apiPath.providerGroup.getAll +
        (providerCodeFromSelectedProviderGroup.value
          ? `/${providerCodeFromSelectedProviderGroup.value}`
          : ""),
      {
        ignoreResponseError: true,
        method: "get",
      },
    ),
  { immediate: false },
);

const { data: baseBranchSelectors } = useAsyncData(`branchSelectors`, () =>
  $bpFetch<Branch[]>(apiPath.branch.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const branchSelectors = computed(() => {
  return (baseBranchSelectors.value || []).map((v) => {
    return {
      id: v.branchCode,
      name: `${v.branchCode}${String.fromCharCode(160)}${String.fromCharCode(160)}${v.branchNameEN}`,
    };
  });
});

function modifyModificationDocument(v: ModificationDocument[]) {
  return (v || []).map((v, i) => {
    const offset = dataTableFilters.value.offset > 1 ? dataTableFilters.value.offset : 0;
    return {
      ...v,
      no: dataTableFilters.value.currentPage - offset + i,
      can_delete_row: v.status !== "Y",
      readable_status: generateModificationDocumentReadableStatus(v.status)?.context,
      readable_date_log: dayjs(v.dateLog).format(dateStr.readableDate),
      readable_paid_amount: Number(v.paidAmount).toLocaleString(),
    };
  });
}

const baseDefaultData = ref<ModificationDocument[]>([]);

const isAllowedChangeDefaultData = ref<boolean>(false);
const isAllowedUpdateDefaultData = ref<boolean>(false);

function globalFilter(data: ModificationDocument[], filterGlobalValue: string) {
  return data.filter((v) => {
    return (
      v.providerGroup.includes(filterGlobalValue) ||
      v.providerCode.includes(filterGlobalValue) ||
      v.fccref?.includes(filterGlobalValue) ||
      v.consumerNo?.includes(filterGlobalValue) ||
      v.paidAmount.includes(filterGlobalValue) ||
      v.adjustOption?.includes(filterGlobalValue) ||
      v.status.includes(filterGlobalValue) ||
      v.userCreate?.includes(filterGlobalValue) ||
      v.readable_paid_amount?.includes(filterGlobalValue) ||
      v.readable_status?.includes(filterGlobalValue)
    );
  });
}

const defaultData = computed(() => {
  return modifyModificationDocument(baseDefaultData.value);
});

watch(modificationDocumentData, (v) => {
  if (
    (!isAllowedChangeDefaultData.value || isAllowedUpdateDefaultData.value) &&
    modificationDocumentData.value &&
    modificationDocumentData.value.length > 0
  ) {
    baseDefaultData.value = v || [];

    modificationDocumentData.value = defaultData.value || [];
    const filterGlobalValue = dataTableFilters.value?.globalSearch;
    if (filterGlobalValue) {
      modificationDocumentData.value = globalFilter(defaultData.value, filterGlobalValue);
    }

    isAllowedChangeDefaultData.value = true;
    isAllowedUpdateDefaultData.value = false;
  }
});

const data = computed(() => {
  const baseData = modifyModificationDocument(modificationDocumentData.value || []);

  const sortedData = dynamicMultiSort(baseData, [
    { key: "no", order: dataTableFilters.value.sort_by_no },
    { key: "providerGroup", order: dataTableFilters.value.sort_by_provider_group },
    { key: "providerCode", order: dataTableFilters.value.sort_by_provider_code },
    { key: "fccref", order: dataTableFilters.value.sort_by_fccref },
    { key: "consumerNo", order: dataTableFilters.value.sort_by_consumer_no },
    { key: "paidAmount", order: dataTableFilters.value.sort_by_paid_amount },
    { key: "adjustOption", order: dataTableFilters.value.sort_by_adjust_option },
    { key: "status", order: dataTableFilters.value.sort_by_status },
    { key: "userCreate", order: dataTableFilters.value.sort_by_user_create },
    { key: "dateLog", order: dataTableFilters.value.sort_by_date_log },
  ]);
  return fetchPaginatedData(
    sortedData,
    dataTableFilters.value.currentPage,
    dataTableFilters.value.limit,
  ).data;
});

const columnHelper = createColumnHelper<ModificationDocument>();

const mainColumns = [
  columnHelper.accessor("no", {
    enableResizing: false,
    id: "no",
    cell: (info) => info.getValue(),
    header: () => "ລຳດັບ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("providerGroup", {
    id: "provider_group",
    cell: (info) => info.getValue(),
    header: () => "ກຸ່ມຜູ້ໃຫ້ບໍລິການ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("providerCode", {
    id: "provider_code",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ລະຫັດຜູ້ໃຫ້ບໍລິການ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("fccref", {
    id: "fccref",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເລກອ້າງອີງຂອງທຸລະກຳ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("consumerNo", {
    id: "consumer_no",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ລະຫັດລູກຄ້າ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("paidAmount", {
    id: "paid_amount",
    cell: (info) => (info.getValue() ? Number(info.getValue()).toLocaleString() : h(Null)),
    header: () => "ຈຳນວນເງິນ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("adjustOption", {
    id: "adjust_option",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ປະເພດການດັດແກ້",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("status", {
    id: "status",
    cell: (info) => {
      const readableStatus = generateModificationDocumentReadableStatus(
        info.row.original.status || "",
      );
      return (
        h(
          "span",
          {
            style: {
              color: readableStatus?.colorCode,
              fontWeight: "bold",
            },
          },
          readableStatus?.context,
        ) || h(Null)
      );
    },
    header: () => "ສະຖານະ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("userCreate", {
    id: "user_create",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ອັບໂຫລດ",
    footer: (props) => props.column.id,
  }),

  columnHelper.accessor("dateLog", {
    id: "date_log",
    cell: (info) =>
      info.getValue() ? dayjs(info.getValue()).format(dateStr.readableDate) : h(Null),
    header: () => "ວັນທີ່ອັບໂຫລດ",
    footer: (props) => props.column.id,
  }),
];

const modificationDocumentColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  modificationDocumentColumns.value = [...mainColumns];
});

const {
  value: statusFieldFilter,
  update: updateStatusFieldFilter,
  reset: resetStatusFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_equal_by_status",
  type: "selector",
  label: "ສະຖານະ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  options: modificationDocumentStatus,
  inputAttributes: {
    placeholder: "ສະຖານະ",
    label: "name",
    class: "h-[40px]",
  },
});

const {
  value: uploadedAtBetweenFieldFilter,
  update: updateUploadedAtBetweenFieldFilter,
  reset: resetUploadedAtBetweenFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_date_between_by_uploaded_at",
  type: "date",
  label: "ວັນທີອັບໂຫລດ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    showTime: false,
    selectionMode: "range",
    placeholder: "ວັນທີອັບໂຫລດ",
    class: "h-[40px]",
  },
});

const {
  value: noFieldSort,
  update: updateNoFieldSort,
  reset: resetNoFieldSort,
} = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "No",
  value: "",
});

const {
  value: providerGroupFieldSort,
  update: updateProviderGroupFieldSort,
  reset: resetProviderGroupFieldSort,
} = useRefRef<DynamicField>({
  id: "provider_group",
  name: "sort_by_provider_group",
  type: "sort",
  label: "Title",
  value: "",
});

const {
  value: providerCodeFieldSort,
  update: updateProviderCodeFieldSort,
  reset: resetProviderCodeFieldSort,
} = useRefRef<DynamicField>({
  id: "provider_code",
  name: "sort_by_provider_code",
  type: "sort",
  label: "Code",
  value: "",
});

const {
  value: fccrefFieldSort,
  update: updateFccrefFieldSort,
  reset: resetFccrefFieldSort,
} = useRefRef<DynamicField>({
  id: "fccref",
  name: "sort_by_fccref",
  type: "sort",
  label: "Fccref",
  value: "",
});

const {
  value: consumerNoFieldSort,
  update: updateConsumerNoFieldSort,
  reset: resetConsumerNoFieldSort,
} = useRefRef<DynamicField>({
  id: "consumer_no",
  name: "sort_by_consumer_no",
  type: "sort",
  label: "Consumer no",
  value: "",
});

const {
  value: paidAmountFieldSort,
  update: updatePaidAmountFieldSort,
  reset: resetPaidAmountFieldSort,
} = useRefRef<DynamicField>({
  id: "paid_amount",
  name: "sort_by_paid_amount",
  type: "sort",
  label: "Paid amount",
  value: "",
});

const {
  value: adjustOptionFieldSort,
  update: updateAdjustOptionFieldSort,
  reset: resetAdjustOptionFieldSort,
} = useRefRef<DynamicField>({
  id: "adjust_option",
  name: "sort_by_adjust_option",
  type: "sort",
  label: "Adjust option",
  value: "",
});

const {
  value: statusFieldSort,
  update: updateStatusFieldSort,
  reset: resetStatusFieldSort,
} = useRefRef<DynamicField>({
  id: "status",
  name: "sort_by_status",
  type: "sort",
  label: "Status",
  value: "",
});

const {
  value: userCreateFieldSort,
  update: updateUserCreateFieldSort,
  reset: resetUserCreateFieldSort,
} = useRefRef<DynamicField>({
  id: "user_create",
  name: "sort_by_user_create",
  type: "sort",
  label: "User create",
  value: "",
});

const {
  value: dateLogFieldSort,
  update: updateDateLogFieldSort,
  reset: resetDateLogFieldSort,
} = useRefRef<DynamicField>({
  id: "date_log",
  name: "sort_by_date_log",
  type: "sort",
  label: "Date log",
  value: "",
});

function handleFieldFilterChange(e: any) {
  updateStatusFieldFilter("value", e.value, e.name);
  updateUploadedAtBetweenFieldFilter("value", e.value, e.name);
}

function handleGlobalSearchSubmit() {
  updateDataTableFilters("currentPage", 1);
  updateDataTableFilters("offset", undefined);

  updateDataTableFilters("filter_global", globalSearch.value);

  const filterGlobalValue = dataTableFilters.value?.filter_global;
  if (filterGlobalValue) {
    modificationDocumentData.value = globalFilter(defaultData.value, filterGlobalValue);
  } else {
    modificationDocumentData.value = defaultData.value;
  }

  if (modificationDocumentData.value && modificationDocumentData.value.length > 0) {
    rowStatus.value = "found";
    totalCountMenus.value = modificationDocumentData.value.length.toString();
  } else {
    rowStatus.value = "not found";
    totalCountMenus.value = "0";
  }
}

function handleFieldSortChange(e: any) {
  updateNoFieldSort("value", e.value, e.name);
  updateProviderGroupFieldSort("value", e.value, e.name);
  updateProviderCodeFieldSort("value", e.value, e.name);
  updateFccrefFieldSort("value", e.value, e.name);
  updateConsumerNoFieldSort("value", e.value, e.name);
  updatePaidAmountFieldSort("value", e.value, e.name);
  updateAdjustOptionFieldSort("value", e.value, e.name);
  updateStatusFieldSort("value", e.value, e.name);
  updateUserCreateFieldSort("value", e.value, e.name);
  updateDateLogFieldSort("value", e.value, e.name);
}

async function handleFilterSubmit(e: any) {
  const defaultDataTableFilters = dataTableFilters.value;
  const uploadedAtBetween =
    e.filter_date_between_by_uploaded_at && e.filter_date_between_by_uploaded_at.length === 2
      ? [
          dayjs(e.filter_date_between_by_uploaded_at[0]).format(dateStr.date),
          dayjs(e.filter_date_between_by_uploaded_at[1]).format(dateStr.date),
        ].join(", ")
      : "";

  const status = e.filter_equal_by_status?.id;

  updateDataTableFilters("filter_equal_by_status", status);
  updateDataTableFilters("filter_date_time_between_by_uploaded_at", uploadedAtBetween);

  if (
    defaultDataTableFilters.filter_equal_by_status !== status &&
    !(defaultDataTableFilters.filter_equal_by_status === "ALL" && !status)
  ) {
    isAllowedChangeDefaultData.value = false;
    modificationDocumentRefresh();
  }

  if (
    defaultDataTableFilters.filter_date_between_by_uploaded_at !==
    e.filter_date_between_by_uploaded_at
  ) {
    if (uploadedAtBetween) {
      modificationDocumentData.value = data.value.filter((v) => {
        return filterBetweenDates({
          startDate: e.filter_date_between_by_uploaded_at[0],
          endDate: e.filter_date_between_by_uploaded_at[1],
          middleDate: v.dateLog,
        });
      });
    }
    if (!e.filter_date_between_by_uploaded_at) {
      if (!(modificationDocumentData.value && modificationDocumentData.value.length > 0)) {
        modificationDocumentData.value = defaultData.value;
      }
    }
  }

  if (modificationDocumentData.value && modificationDocumentData.value.length > 0) {
    rowStatus.value = "found";
    totalCountMenus.value = modificationDocumentData.value.length.toString();
  } else {
    rowStatus.value = "not found";
    totalCountMenus.value = "0";
  }
}

function handleSortSubmit(e: any) {
  Object.keys(e).forEach((v) => {
    updateDataTableFilters(v, e[v]);
  });
}

function handleResetFilters(e: any) {
  resetNoFieldSort();
  resetStatusFieldFilter();
  resetUploadedAtBetweenFieldFilter();
  resetProviderGroupFieldSort();
  resetProviderCodeFieldSort();
  resetFccrefFieldSort();
  resetConsumerNoFieldSort();
  resetPaidAmountFieldSort();
  resetAdjustOptionFieldSort();
  resetStatusFieldSort();
  resetUserCreateFieldSort();
  resetDateLogFieldSort();

  globalSearch.value = "";
  resetDateTableFilters();

  modificationDocumentRefresh();
}

function handlePageSelectionChange(e: any) {
  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("limit", e);
  updateDataTableFilters("currentPage", 1);
}

function handlePaginationChange(e: any) {
  updateDataTableFilters("offset", e);
  updateDataTableFilters("currentPage", e);
}

const isCreatedDialogOpen = ref(false);

const isUpdatedDialogOpen = ref(false);
const canUpdateDialog = ref(true);

const {
  value: providerGroupField,
  update: updateProviderGroupField,
  reset: resetProviderGroupField,
} = useRefRef<DynamicField>({
  name: "provider_group",
  type: "selector",
  label: "ກຸ່ມຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    appendToBody: true,
    placeholder: "ກຸ່ມຜູ້ໃຫ້ບໍລິການ",
    class: "h-[40px]",
  },
});

const {
  value: providerCodeField,
  update: updateProviderCodeField,
  reset: resetProviderCodeField,
} = useRefRef<DynamicField>({
  name: "provider_code",
  type: "selector",
  label: "ລະຫັດຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "ລະຫັດຜູ້ໃຫ້ບໍລິການ",
    class: "h-[40px]",
  },
});

const {
  value: fccrefField,
  update: updateFccrefField,
  reset: resetFccrefField,
} = useRefRef<DynamicField>({
  name: "fccref",
  type: "string",
  label: "ເລກອ້າງອີງຂອງທຸລະກຳ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ເລກອ້າງອີງຂອງທຸລະກຳ",
    class: "h-[40px]",
  },
});

const {
  value: consumerNoField,
  update: updateConsumerNoField,
  reset: resetConsumerNoField,
} = useRefRef<DynamicField>({
  name: "consumer_no",
  type: "string",
  label: "ເລກລະຫັດ/ເລກສັນຍາ/ເບີໂທ",
  value: "",
  inputAttributes: {
    placeholder: "ເລກລະຫັດ/ເລກສັນຍາ/ເບີໂທ",
    class: "h-[40px]",
  },
});

const {
  value: documentReceivedFromBranchField,
  update: updateDocumentReceivedFromBranchField,
  reset: resetDocumentReceivedFromBranchField,
} = useRefRef<DynamicField>({
  name: "document_received_from_branch",
  type: "selector",
  label: "ຮັບເອກະສານຈາກ ສາຂາ ຫລື ໜ່ວຍ",
  value: "",
  options: [],
  inputAttributes: {
    label: "name",
    placeholder: "ຮັບເອກະສານຈາກ ສາຂາ ຫລື ໜ່ວຍ",
    class: "h-[40px]",
  },
});

const {
  value: documentReceivedFromTellerField,
  update: updateDocumentReceivedFromTellerField,
  reset: resetDocumentReceivedFromTellerField,
} = useRefRef<DynamicField>({
  name: "document_received_from_teller",
  type: "string",
  label: "ຮັບເອກະສານຈາກ ເທວເລີ້",
  value: "",
  inputAttributes: {
    placeholder: "ຮັບເອກະສານຈາກ ເທວເລີ້",
    class: "h-[40px]",
  },
});

const {
  value: operatedDateField,
  update: updateOperatedDateField,
  reset: resetOperatedDateField,
} = useRefRef<DynamicField>({
  name: "operated_date",
  type: "date",
  label: "ວັນທີ່ເຮັດທຸລະກຳ",
  value: "",
  inputAttributes: {
    dateFormat: "dd/mm/yy",
    appendTo: "body",
    selectionMode: "single",
    placeholder: "ວັນທີ່ເຮັດທຸລະກຳ",
    class: "h-[40px]",
  },
});

const {
  value: customerFillFormDateField,
  update: updateCustomerFillFormDateField,
  reset: resetCustomerFillFormDateField,
} = useRefRef<DynamicField>({
  name: "customer_fill_form_date",
  type: "date",
  label: "ວັນທີ່ລູກຄ້າເຂົ້າມາຂຽນເອກະສານ",
  value: "",
  inputAttributes: {
    dateFormat: "dd/mm/yy",
    appendTo: "body",
    selectionMode: "single",
    placeholder: "ວັນທີ່ລູກຄ້າເຂົ້າມາຂຽນເອກະສານ",
    class: "h-[40px]",
  },
});

const {
  value: documentReceivedDateField,
  update: updateDocumentReceivedDateField,
  reset: resetDocumentReceivedDateField,
} = useRefRef<DynamicField>({
  name: "document_received_date",
  type: "date",
  label: "ວັນທີ່ຮັບເອກະສານ",
  value: "",
  inputAttributes: {
    dateFormat: "dd/mm/yy",
    appendTo: "body",
    selectionMode: "single",
    placeholder: "ວັນທີ່ຮັບເອກະສານ",
    class: "h-[40px]",
  },
});

const {
  value: amountField,
  update: updateAmountField,
  reset: resetAmountField,
} = useRefRef<DynamicField>({
  name: "amount",
  type: "number",
  label: "ຈຳນວນເງິນ",
  value: null,
  inputAttributes: {
    placeholder: "ຈຳນວນເງິນ",
    class: "h-[40px]",
  },
});

const {
  value: feeRefField,
  update: updateFeeRefField,
  reset: resetFeeRefField,
} = useRefRef<DynamicField>({
  name: "fee_ref",
  type: "string",
  label: "ເລກອ້າງອີງຄ່າທໍານຽມ",
  value: "",
  inputAttributes: {
    placeholder: "ເລກອ້າງອີງຄ່າທໍານຽມ",
    class: "h-[40px]",
  },
});

const {
  value: isCostFeeField,
  update: updateIsCostFeeField,
  reset: resetIsCostFeeField,
} = useRefRef<DynamicField>({
  name: "is_cost_fee",
  type: "checkbox",
  label: "ບໍ່ເກັບຄ່າທໍານຽມ 10,000 ກີບ",
  value: false,
  inputAttributes: {
    placeholder: "ບໍ່ເກັບຄ່າທໍານຽມ 10,000 ກີບ",
    class: "h-[40px]",
  },
});

const {
  value: adjustOptionsField,
  update: updateAdjustOptionsField,
  reset: resetAdjustOptionsField,
} = useRefRef<DynamicField>({
  name: "adjust_options",
  type: "selector",
  label: "ປະເພດການດັດແກ້",
  value: "",
  options: modificationDocumentAdjustOptions,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "ປະເພດການດັດແກ້",
    class: "h-[40px]",
  },
});

const {
  value: remarkField,
  update: updateRemarkField,
  reset: resetRemarkField,
} = useRefRef<DynamicField>({
  name: "remark",
  type: "textarea",
  label: "ໝາຍເຫດ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ໝາຍເຫດ",
    class: "h-[100px]",
  },
});

const {
  value: documentFileField,
  update: updateDocumentFileField,
  reset: resetDocumentFileField,
} = useRefRef<DynamicField>({
  name: "document_file",
  type: "file",
  label: "ອັບໂຫລດ ເອກະສານ",
  fileLabel: "ໄຟລ​໌ ອັບໂຫລດ ເອກະສານ",
  value: "",
  fieldWrapperAttributes: {
    class: "h-[40px]",
  },
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ອັບໂຫລດ ເອກະສານ",
    class: "h-[40px]",
  },
});

const idActiveUpdated = ref();

watch(
  () => providerGroupField.value.value,
  (v) => {
    if (v) {
      providerCodeFromSelectedProviderGroup.value = v.id;
      providerCodeSelectorsRefresh();
    } else {
      providerCodeField.value.options = [];
    }
  },
);

watch(providerCodeSelectors, () => {
  updateProviderCodeField(
    "options",
    (providerCodeSelectors.value || []).map((v) => {
      return {
        id: v,
        name: v,
      };
    }),
  );
});

function handleFormFieldsChange(e: any) {
  updateProviderGroupField("value", e.value, e.name);
  if (e.name === "provider_group") {
    updateProviderCodeField("value", "");
  } else {
    updateProviderCodeField("value", e.value, e.name);
  }
  updateConsumerNoField("value", e.value, e.name);
  updateDocumentReceivedFromBranchField("value", e.value, e.name);
  updateDocumentReceivedFromTellerField("value", e.value, e.name);
  updateOperatedDateField("value", e.value, e.name);
  updateCustomerFillFormDateField("value", e.value, e.name);
  updateDocumentReceivedDateField("value", e.value, e.name);
  updateAmountField("value", e.value, e.name);
  updateFccrefField("value", e.value, e.name);
  updateIsCostFeeField("value", e.value, e.name);
  if (e.name === "is_cost_fee") {
    if (e.value) {
      updateFeeRefField("isNull", true);
    } else {
      updateFeeRefField("isNull", false);
    }
  } else {
    updateFeeRefField("value", e.value, e.name);
  }
  updateAdjustOptionsField("value", e.value, e.name);
  updateRemarkField("value", e.value, e.name);
  updateDocumentFileField("value", e.value, e.name);
}

async function handleCreatedFormFieldsSubmit() {
  isCreating.value = true;
  try {
    const formData = new FormData();
    formData.append("file", documentFileField.value.value || "");
    formData.append("providerGroup", providerGroupField.value.value?.id || "");
    formData.append("providerCode", providerCodeField.value.value?.id || "");
    formData.append("fccref", fccrefField.value.value || "");
    formData.append("consumerNo", consumerNoField.value.value || "");
    formData.append("branchName", documentReceivedFromBranchField.value.value?.id || "");
    formData.append(
      "paidDate",
      operatedDateField.value.value
        ? dayjs(operatedDateField.value.value).format(dateStr.date)
        : "",
    );
    formData.append("paidAmount", amountField.value.value || "");
    formData.append("userId", documentReceivedFromTellerField.value.value || "");
    formData.append(
      "receiptDate",
      documentReceivedDateField.value.value
        ? dayjs(documentReceivedDateField.value.value).format(dateStr.date)
        : "",
    );
    formData.append(
      "formDate",
      customerFillFormDateField.value.value
        ? dayjs(customerFillFormDateField.value.value).format(dateStr.date)
        : "",
    );
    formData.append("adjustOption", adjustOptionsField.value.value?.id || "");
    formData.append(
      "feeRef",
      feeRefField.value.value
        ? isCostFeeField.value.value === "Y"
          ? feeRefField.value.value
          : ""
        : "",
    );
    formData.append("feeCharge", isCostFeeField.value.value ? "Y" : "N");
    formData.append("remark", remarkField.value.value || "");
    formData.append(
      "status",
      adjustOptionsField.value.value?.id === "ລົງບັນຊີດັດແກ້ສົ່ງເງິນຄືນ" ? "T" : "P",
    );
    formData.append("dateLog", dayjs().format(dateStr.date));
    formData.append("userCreate", fetchJwtToken(authToken)["sub"] || "");

    const res = await $bpFetch<Response<any>>(apiPath.modificationDocument.createOne, {
      method: "POST",
      body: formData,
      onResponseError(e: any) {
        addToast(JSON.stringify(e.response._data.error || "Error"), "error");
      },
    });

    isAllowedUpdateDefaultData.value = true;

    addToast(JSON.stringify(res.responseDesc || message.created), "success");
    isCreatedDialogOpen.value = false;

    updateDataTableFilters("offset", undefined);

    modificationDocumentRefresh();
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {
  updateProviderGroupField("options", providerGroupSelectors.value);
  updateDocumentReceivedFromBranchField("options", branchSelectors.value);
}

function handleFormOnHidden(e: any) {
  canUpdateDialog.value = true;
  resetProviderGroupField();
  resetProviderCodeField();
  resetFccrefField();
  resetConsumerNoField();
  resetDocumentReceivedFromBranchField();
  resetDocumentReceivedFromTellerField();
  resetOperatedDateField();
  resetCustomerFillFormDateField();
  resetDocumentReceivedDateField();
  resetAmountField();
  resetFccrefField();
  resetIsCostFeeField();
  resetAdjustOptionsField();
  resetAmountField();
  resetFeeRefField();
  resetRemarkField();
  resetDocumentFileField();
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  isUpdating.value = true;
  try {
    const formData = new FormData();
    formData.append("file", documentFileField.value.value || "");
    formData.append("providerGroup", providerGroupField.value.value?.id || "");
    formData.append(
      "providerCode",
      providerCodeField.value.value?.id || providerCodeField.value.value || "",
    );
    formData.append("fccref", fccrefField.value.value || "");
    formData.append("consumerNo", consumerNoField.value.value || "");
    formData.append("branchName", documentReceivedFromBranchField.value.value?.id || "");
    formData.append(
      "paidDate",
      operatedDateField.value.value
        ? dayjs(operatedDateField.value.value).format(dateStr.date)
        : "",
    );
    formData.append("paidAmount", amountField.value.value || "");
    formData.append("userId", documentReceivedFromTellerField.value.value || "");
    formData.append(
      "receiptDate",
      documentReceivedDateField.value.value
        ? dayjs(documentReceivedDateField.value.value).format(dateStr.date)
        : "",
    );
    formData.append(
      "formDate",
      customerFillFormDateField.value.value
        ? dayjs(customerFillFormDateField.value.value).format(dateStr.date)
        : "",
    );
    formData.append("adjustOption", adjustOptionsField.value.value?.id || "");
    formData.append(
      "feeRef",
      feeRefField.value.value
        ? isCostFeeField.value.value === "Y"
          ? feeRefField.value.value
          : ""
        : "",
    );
    formData.append("feeCharge", isCostFeeField.value.value ? "Y" : "N");
    formData.append("remark", !remarkField.value.isNull ? remarkField.value.value || "" : "");
    formData.append("status", "P");
    formData.append("dateLog", dayjs().format(dateStr.date));
    formData.append("userCreate", fetchJwtToken(authToken)["sub"] || "");

    const res = await $bpFetch<Response<any>>(apiPath.modificationDocument.updateOne, {
      method: "POST",
      body: formData,
      onResponseError(e: any) {
        addToast(JSON.stringify(e.response._data.error || "Error"), "error");
      },
    });

    isAllowedUpdateDefaultData.value = true;

    addToast(JSON.stringify(res.responseDesc || message.updated), "success");
    isUpdatedDialogOpen.value = false;
    modificationDocumentRefresh();
  } catch (e) {
    addToast(JSON.stringify(e), "error");
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  updateProviderGroupField("options", providerGroupSelectors.value);
  updateProviderGroupField(
    "value",
    providerGroupField.value.options?.find((v) => v.id === data.value[e]?.providerGroup) || "",
  );
  updateProviderCodeField("value", data.value[e]?.providerCode || "");
  updateFccrefField("value", data.value[e]?.fccref || "");
  updateConsumerNoField("value", data.value[e]?.consumerNo || "");
  updateDocumentReceivedFromBranchField("options", branchSelectors.value);
  updateDocumentReceivedFromBranchField(
    "value",
    documentReceivedFromBranchField.value.options?.find(
      (v) => v.id === data.value[e]?.branchName,
    ) || "",
  );
  updateDocumentReceivedFromTellerField("value", data.value[e]?.userId || "");
  updateOperatedDateField(
    "value",
    data.value[e]?.paidDate ? dayjs(data.value[e]?.paidDate).toDate() : "",
  );
  updateCustomerFillFormDateField(
    "value",
    data.value[e]?.formDate ? dayjs(data.value[e]?.formDate).toDate() : "",
  );
  updateDocumentReceivedDateField(
    "value",
    data.value[e]?.receiptDate ? dayjs(data.value[e]?.receiptDate).toDate() : "",
  );
  updateAmountField("value", data.value[e]?.paidAmount ? Number(data.value[e]?.paidAmount) : "");
  updateIsCostFeeField("value", data.value[e]?.feeCharge === "Y" ? true : false);
  if (isCostFeeField.value.value) {
    updateFeeRefField("isNull", true);
  }
  updateFeeRefField("value", data.value[e]?.feeRef || "");
  updateAdjustOptionsField(
    "value",
    modificationDocumentAdjustOptions.find((v) => v.id === data.value[e]?.adjustOption) || "",
  );
  updateRemarkField("value", data.value[e]?.remark || "");

  const documentFilePath = data.value[e]?.pathFile;
  if (documentFilePath) {
    updateDocumentFileField("label", documentFileField.value.label + ` (ຕ້ອງການປ່ຽນແປງໄຟລ໌?)`);
  }
  updateDocumentFileField(
    "defaultValue",
    documentFilePath ? `${apiBpFileUploadUrl}${documentFilePath}` : "",
  );

  if (data.value[e]?.status === "Y") {
    updateDocumentFileField("disableLabel", true);
    updateProviderGroupField("disabled", true);
    updateProviderCodeField("disabled", true);
    updateConsumerNoField("disabled", true);
    updateDocumentReceivedFromBranchField("disabled", true);
    updateDocumentReceivedFromTellerField("disabled", true);
    updateOperatedDateField("disabled", true);
    updateCustomerFillFormDateField("disabled", true);
    updateDocumentReceivedDateField("disabled", true);
    updateAmountField("disabled", true);
    updateFeeRefField("disabled", true);
    updateIsCostFeeField("disabled", true);
    updateFccrefField("disabled", true);
    updateAdjustOptionsField("disabled", true);
    updateRemarkField("disabled", true);
    updateDocumentFileField("disabled", true);
    updateDocumentFileField("fieldControllerAttributes", {
      class: "col-span-full document_file_span",
    });
  }
}

async function handleDeleteOne(index: number) {
  try {
    const res = await $bpFetch<Response<any>>(apiPath.modificationDocument.delete, {
      method: "POST",
      body: {
        fccref: data.value[index]?.fccref,
        userCreate: fetchJwtToken(authToken)["sub"],
      },
      onResponseError(e: any) {
        addToast(JSON.stringify(e.response._data.error || "Error"), "error");
      },
    });

    isAllowedUpdateDefaultData.value = true;

    addToast(JSON.stringify(res.responseDesc || message.deleted), "success");
    updateDataTableFilters("offset", undefined);
    modificationDocumentRefresh();
  } catch (e) {
    addToast(JSON.stringify(e), "error");
  }
}

async function handleDeleteAll(indexes: number[]) {}

function handleExportXlsxTableData() {
  exportTableToExcelFromJson(data.value);
}

const isModificationApprovalDialogOpen = ref(false);
const activeData = ref<any>(null);

function handleAction(e: any) {
  switch (e.action) {
    case "display":
      {
        openNewTab(apiBpFileUploadUrl + data.value[e.index]?.pathFile);
      }
      break;
    case "approve":
      {
        activeData.value = data.value[e.index];
        isModificationApprovalDialogOpen.value = true;
      }
      break;
  }
}

const isUpdateSuccessAttractFileLoading = ref(false);

async function handleUpdateSuccessAttractFile(e: any) {
  isUpdateSuccessAttractFileLoading.value = true;
  try {
    const isPendingAccount = e.is_pending_account;
    const userCreate = fetchJwtToken(authToken)["sub"];

    const formData = new FormData();
    if (!isPendingAccount) {
      formData.append("file", e.avis_file);
      formData.append("fccref", e.fccref);
      formData.append("refundDate", e.refund_date ? dayjs(e.refund_date).format(dateStr.date) : "");
      formData.append("fccrefRefund", e.fccref_refund);
      formData.append("userCreate", userCreate);
      formData.append("adjustRemark", e.adjust_remark);
      formData.append("status", "Y");
    } else {
      formData.append("fccref", e.fccref);
      formData.append("refundDate", dayjs().format(dateStr.date));
      formData.append("fccrefRefund", "");
      formData.append("userCreate", userCreate);
      formData.append("adjustRemark", "ກໍາລັງ ລໍຖ້າລົງບັນຊີ");
      formData.append("status", "T");
    }

    const res = await $bpFetch<Response<any>>(
      apiPath.modificationDocument.updateSucessAttractFile,
      {
        method: "POST",
        body: formData,
        onResponseError(e: any) {
          addToast(JSON.stringify(e.response._data.error || "Error"), "error");
        },
      },
    );

    isAllowedUpdateDefaultData.value = true;
    isModificationApprovalDialogOpen.value = false;

    addToast(JSON.stringify(res.responseDesc || message.created), "success");
    modificationDocumentRefresh();
  } catch (e) {
    addToast(JSON.stringify(e), "success");
  } finally {
    isUpdateSuccessAttractFileLoading.value = false;
  }
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ອັບໂຫລດ ເອກະສານ ດັດແກ້", url: "/upload-modification-documents" },
  ]),
);
</script>

<template>
  <PreLoad>
    <!-- approve dialog -->
    <ModificationApprovalDialog
      :loading="isUpdateSuccessAttractFileLoading"
      @on-update="(e) => (isModificationApprovalDialogOpen = e)"
      @on-submit="handleUpdateSuccessAttractFile"
      :isOpen="isModificationApprovalDialogOpen"
      :data="activeData"
    />

    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <DataTable
      sort-mode="attached"
      id="modificationDocument-management"
      create-form-title="ເພີ່ມຂໍ້ມູນ"
      update-form-title="ອັບເດດຂໍ້ມູນ"
      :create-form="{
        form: { class: `grid grid-cols-2 gap-y-3 md-grid-cols-3 md:gap-3` },
        dialog: { style: { width: '850px' } },
      }"
      :update-form="{
        form: { class: `grid grid-cols-2 gap-y-3 md-grid-cols-3 md:gap-3` },
        dialog: { style: { width: '850px' } },
      }"
      :rows="data"
      :rowStatus
      :childTables="[
        { title: 'Role', accessor: 'role', type: 'object', columns: ['name'] },
        {
          title: 'Parent modificationDocument',
          accessor: 'parent_modificationDocument',
          type: 'object',
          columns: ['title'],
        },
        // { title: 'Sub modificationDocuments', accessor: 'sub_modificationDocuments', type: 'array', columns: ['title'] },
      ]"
      :columns="modificationDocumentColumns"
      :totalCount="totalCountMenus"
      v-model:globalSearch="globalSearch"
      @globalSearchSubmit="handleGlobalSearchSubmit"
      :fieldsFilter="[statusFieldFilter, uploadedAtBetweenFieldFilter]"
      :fieldsSort="[
        noFieldSort,
        providerGroupFieldSort,
        providerCodeFieldSort,
        fccrefFieldSort,
        consumerNoFieldSort,
        paidAmountFieldSort,
        adjustOptionFieldSort,
        statusFieldSort,
        userCreateFieldSort,
        dateLogFieldSort,
      ]"
      :numberOfRowPerPage="dataTableFilters.limit"
      :currentPage="dataTableFilters.currentPage"
      v-model:isCreatedDialogOpen="isCreatedDialogOpen"
      v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
      :createdFormFields="[
        providerGroupField,
        providerCodeField,
        fccrefField,
        consumerNoField,
        documentReceivedFromBranchField,
        documentReceivedFromTellerField,
        operatedDateField,
        customerFillFormDateField,
        documentReceivedDateField,
        amountField,
        feeRefField,
        isCostFeeField,
        adjustOptionsField,
        remarkField,
        documentFileField,
      ]"
      :updatedFormFields="[
        providerGroupField,
        providerCodeField,
        fccrefField,
        consumerNoField,
        documentReceivedFromBranchField,
        documentReceivedFromTellerField,
        operatedDateField,
        customerFillFormDateField,
        documentReceivedDateField,
        amountField,
        feeRefField,
        isCostFeeField,
        adjustOptionsField,
        remarkField,
        documentFileField,
      ]"
      :createdFormSchema="createdMenuSchema"
      :updatedFormSchema="updatedMenuSchema"
      @handle-action="handleAction"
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
      @pageSelectionChange="handlePageSelectionChange"
      @paginationChange="handlePaginationChange"
      @fieldFilterChange="handleFieldFilterChange"
      @resetFilters="handleResetFilters"
      @filterSubmit="handleFilterSubmit"
      @fieldSortChange="handleFieldSortChange"
      @sortSubmit="handleSortSubmit"
      :disabled-deleting-forever="!isRoleAllowed"
      :disabled-updating="!canUpdateDialog"
      :add-displaying-modification="true"
      :add-saving-success-modification="true"
      :is-creating
      :is-updating
    />
  </PreLoad>
</template>
<style>
.filter-popper .v-popper__inner {
  overflow: unset;
}
.sort-popper .v-popper__inner {
  overflow: unset;
}

.document_file_span .file-title {
  max-width: unset;
}
</style>
