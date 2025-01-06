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
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { createColumnHelper } from "@tanstack/vue-table";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import type Branch from "~/interfaces/models/branch.model";
import type ModificationDocument from "~/interfaces/models/modificationDocument.model";
import {
  generateModificationDocumentReadableStatus,
  modificationDocumentAdjustOptions,
  modificationDocumentStatus,
} from "~/interfaces/models/modificationDocument.model";
import { RoleSystem } from "~/interfaces/models/role.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { authToken, fetchJwtToken } from "~/plugins/ofetch";

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = computed(() =>
  hasAtLeastOnePermissionOrRole(
    [RoleSystem.SUPERADMIN],
    preAuth.activeUser.value?.role_names || [],
  ),
);

const { addToast } = useToast();

const { $bpFetch } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const numberOfRowPerPage = ref(25);

const { dataTableFilters, resetOffset, currentPage } = useDataTable({
  limit: numberOfRowPerPage.value,
  filter_equal_by_status: "ALL",
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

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
        const xTotalLength = ((context.response._data || []) as any[]).length;

        totalCountMenus.value = xTotalLength !== 0 ? xTotalLength.toString() || "" : "";
        if (totalCountMenus.value) {
          rowStatus.value = "found";
        } else {
          rowStatus.value = "not found";
        }
      },
      onResponseError(e: any) {
        rowStatus.value = "not found";
      },
      onRefresh() {
        modificationDocumentRefresh();
      },
    },
  ),
);

const { data: providerGroupSelectors } = useAsyncData(`providerGroupSelectors`, () =>
  $bpFetch<string[]>(apiPath.providerGroup.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const providerCodeFromSelectedProviderGroup = ref(null);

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

const { data: branchSelectors } = useAsyncData(`branchSelectors`, () =>
  $bpFetch<Branch[]>(apiPath.branch.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const defaultData = ref<ModificationDocument[]>([]);

const isAllowedChangeDefaultData = ref<boolean>(false);

watch([modificationDocumentData], () => {
  if (
    !isAllowedChangeDefaultData.value &&
    modificationDocumentData.value &&
    modificationDocumentData.value.length > 0
  ) {
    defaultData.value = modificationDocumentData.value;
    isAllowedChangeDefaultData.value = true;
  }
});

const data = computed(() => {
  const baseData = (modificationDocumentData.value || []).map((v, i) => {
    return {
      ...v,
      no:
        i +
        1 +
        (currentPage.value - 1) * dataTableFilters.value.limit -
        (dataTableFilters.value.offset || 0).toString(),
      readable_status: generateModificationDocumentReadableStatus(v.status)?.context,
      readable_date_log: dayjs(v.dateLog).format(dateStr.readableDate),
      readable_paid_amount: Number(v.paidAmount).toLocaleString(),
    };
  });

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
  return fetchPaginatedData(sortedData, currentPage.value, dataTableFilters.value.limit).data;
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

const statusFieldFilter = ref<DynamicField>({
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

const uploadedAtBetweenFieldFilter = ref<DynamicField>({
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

const noFieldSort = ref<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "No",
  value: "",
});

const providerGroupFieldSort = ref<DynamicField>({
  id: "provider_group",
  name: "sort_by_provider_group",
  type: "sort",
  label: "Title",
  value: "",
});

const providerCodeFieldSort = ref<DynamicField>({
  id: "provider_code",
  name: "sort_by_provider_code",
  type: "sort",
  label: "Code",
  value: "",
});

const fccrefFieldSort = ref<DynamicField>({
  id: "fccref",
  name: "sort_by_fccref",
  type: "sort",
  label: "Fccref",
  value: "",
});

const consumerNoFieldSort = ref<DynamicField>({
  id: "consumer_no",
  name: "sort_by_consumer_no",
  type: "sort",
  label: "Consumer no",
  value: "",
});

const paidAmountFieldSort = ref<DynamicField>({
  id: "paid_amount",
  name: "sort_by_paid_amount",
  type: "sort",
  label: "Paid amount",
  value: "",
});

const adjustOptionFieldSort = ref<DynamicField>({
  id: "adjust_option",
  name: "sort_by_adjust_option",
  type: "sort",
  label: "Adjust option",
  value: "",
});

const statusFieldSort = ref<DynamicField>({
  id: "status",
  name: "sort_by_status",
  type: "sort",
  label: "Status",
  value: "",
});

const userCreateFieldSort = ref<DynamicField>({
  id: "user_create",
  name: "sort_by_user_create",
  type: "sort",
  label: "User create",
  value: "",
});

const dateLogFieldSort = ref<DynamicField>({
  id: "date_log",
  name: "sort_by_date_log",
  type: "sort",
  label: "Date log",
  value: "",
});

function handleFieldFilterChange(e: any) {
  switch (e.name) {
    case "filter_equal_by_status":
      {
        statusFieldFilter.value.value = e.value;
      }
      break;
    case "filter_date_time_between_by_upload_at":
      {
        uploadedAtBetweenFieldFilter.value.value = e.value;
      }
      break;
  }
}

function handleGlobalSearchSubmit() {
  resetOffset();

  const dataTableFiltersCurrent = {
    ...dataTableFilters.value,
    filter_global: globalSearch.value,
  } as any;

  dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent);

  const filterGlobalValue = dataTableFilters.value?.filter_global;
  if (filterGlobalValue) {
    modificationDocumentData.value = data.value?.filter((v) => {
      return (
        v.providerGroup.includes(filterGlobalValue) ||
        v.providerCode.includes(filterGlobalValue) ||
        v.fccref?.includes(filterGlobalValue) ||
        v.consumerNo?.includes(filterGlobalValue) ||
        v.paidAmount.includes(filterGlobalValue) ||
        v.adjustOption?.includes(filterGlobalValue) ||
        v.status.includes(filterGlobalValue) ||
        v.userCreate?.includes(filterGlobalValue) ||
        v.readable_date_log?.includes(filterGlobalValue) ||
        v.readable_paid_amount?.includes(filterGlobalValue) ||
        v.readable_status?.includes(filterGlobalValue)
      );
    });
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
  switch (e.name) {
    case "sort_by_no":
      {
        noFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_provider_group":
      {
        providerGroupFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_provider_code":
      {
        providerCodeFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_fccref":
      {
        fccrefFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_consumer_no":
      {
        consumerNoFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_paid_amount":
      {
        paidAmountFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_adjust_option":
      {
        adjustOptionFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_status":
      {
        statusFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_user_create":
      {
        userCreateFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_date_log":
      {
        dateLogFieldSort.value.value = e.value;
      }
      break;
  }
}

async function handleFilterSubmit(e: any) {
  console.log(defaultData.value);
  const defaultDataTableFilters = dataTableFilters.value;
  const uploadedAtBetween =
    e.filter_date_between_by_uploaded_at && e.filter_date_between_by_uploaded_at.length === 2
      ? [
          dayjs(e.filter_date_between_by_uploaded_at[0]).format(dateStr.date),
          dayjs(e.filter_date_between_by_uploaded_at[1]).format(dateStr.date),
        ].join(", ")
      : "";

  const status = e.filter_equal_by_status?.id;

  const dataTableFiltersCurrent = {
    ...dataTableFilters.value,
    ...e,
    filter_equal_by_status: status,
    ...(uploadedAtBetween && {
      filter_date_time_between_by_uploaded_at: uploadedAtBetween,
    }),
  };

  resetOffset();

  dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent) as any;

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
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    ...e,
  }) as any;
}

function handleResetFilters(e: any) {
  statusFieldFilter.value.value = "";
  uploadedAtBetweenFieldFilter.value.value = "";

  providerGroupFieldSort.value.value = "";
  providerCodeFieldSort.value.value = "";
  fccrefFieldSort.value.value = "";
  consumerNoFieldSort.value.value = "";
  paidAmountFieldSort.value.value = "";
  adjustOptionFieldSort.value.value = "";
  statusFieldSort.value.value = "";
  userCreateFieldSort.value.value = "";
  dateLogFieldSort.value.value = "";

  globalSearch.value = "";
  currentPage.value = 1;
  numberOfRowPerPage.value = 25;

  dataTableFilters.value = {
    limit: numberOfRowPerPage.value,
    filter_equal_by_status: "ALL",
  };

  modificationDocumentRefresh();
}

function handlePageSelectionChange(e: any) {
  resetOffset();

  const dataTableFiltersCurrent = {
    ...dataTableFilters.value,
    limit: e,
  } as any;

  //numberOfRowPerPage.value = e === "ALL" ? parseInt(totalCountMenus.value) : e;
  numberOfRowPerPage.value = e;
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

const providerGroupField = ref<DynamicField>({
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

const providerCodeField = ref<DynamicField>({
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

const fccrefField = ref<DynamicField>({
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

const consumerNoField = ref<DynamicField>({
  name: "consumer_no",
  type: "string",
  label: "ເລກລະຫັດ/ເລກສັນຍາ/ເບີໂທ",
  value: "",
  inputAttributes: {
    placeholder: "ເລກລະຫັດ/ເລກສັນຍາ/ເບີໂທ",
    class: "h-[40px]",
  },
});

const documentReceivedFromBranchField = ref<DynamicField>({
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

const documentReceivedFromTellerField = ref<DynamicField>({
  name: "document_received_from_teller",
  type: "string",
  label: "ຮັບເອກະສານຈາກ ເທວເລີ້",
  value: "",
  inputAttributes: {
    placeholder: "ຮັບເອກະສານຈາກ ເທວເລີ້",
    class: "h-[40px]",
  },
});

const operatedDateField = ref<DynamicField>({
  name: "operated_date",
  type: "date",
  label: "ວັນທີ່ເຮັດທຸລະກຳ",
  value: "",
  inputAttributes: {
    appendTo: "body",
    selectionMode: "single",
    placeholder: "ວັນທີ່ເຮັດທຸລະກຳ",
    class: "h-[40px]",
  },
});

const customerFillFormDateField = ref<DynamicField>({
  name: "customer_fill_form_date",
  type: "date",
  label: "ວັນທີ່ລູກຄ້າເຂົ້າມາຂຽນເອກະສານ",
  value: "",
  inputAttributes: {
    appendTo: "body",
    selectionMode: "single",
    placeholder: "ວັນທີ່ລູກຄ້າເຂົ້າມາຂຽນເອກະສານ",
    class: "h-[40px]",
  },
});

const documentReceivedDateField = ref<DynamicField>({
  name: "document_received_date",
  type: "date",
  label: "ວັນທີ່ຮັບເອກະສານ",
  value: "",
  inputAttributes: {
    appendTo: "body",
    selectionMode: "single",
    placeholder: "ວັນທີ່ຮັບເອກະສານ",
    class: "h-[40px]",
  },
});

const amountField = ref<DynamicField>({
  name: "amount",
  type: "number",
  label: "ຈຳນວນເງິນ",
  value: null,
  inputAttributes: {
    placeholder: "ຈຳນວນເງິນ",
    class: "h-[40px]",
  },
});

const feeRefField = ref<DynamicField>({
  name: "fee_ref",
  type: "string",
  label: "ເລກອ້າງອີງຄ່າທໍານຽມ",
  value: "",
  inputAttributes: {
    placeholder: "ເລກອ້າງອີງຄ່າທໍານຽມ",
    class: "h-[40px]",
  },
});

const isCostFeeField = ref<DynamicField>({
  name: "is_cost_fee",
  type: "checkbox",
  label: "ບໍ່ເກັບຄ່າທໍານຽມ 10,000 ກີບ",
  value: false,
  inputAttributes: {
    placeholder: "ບໍ່ເກັບຄ່າທໍານຽມ 10,000 ກີບ",
    class: "h-[40px]",
  },
});

const adjustOptionsField = ref<DynamicField>({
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

const remarkField = ref<DynamicField>({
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

const documentFileField = ref<DynamicField>({
  name: "document_file",
  type: "file",
  label: "ອັບໂຫລດ ເອກະສານ",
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

watch(providerGroupSelectors, () => {
  providerGroupField.value.options = (providerGroupSelectors.value || []).map((v) => {
    return {
      id: v,
      name: v,
    };
  });
});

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
  providerCodeField.value.options = (providerCodeSelectors.value || []).map((v) => {
    return {
      id: v,
      name: v,
    };
  });
});

watch(branchSelectors, () => {
  documentReceivedFromBranchField.value.options = (branchSelectors.value || []).map((v) => {
    return {
      id: v.branchCode,
      name: `${v.branchCode}${String.fromCharCode(160)}${String.fromCharCode(160)}${v.branchNameEN}`,
    };
  });
});

function handleFormFieldsChange(e: any) {
  switch (e.name) {
    case "provider_group":
      {
        providerGroupField.value.value = e.value;
      }
      break;
    case "provider_code":
      {
        providerCodeField.value.value = e.value;
      }
      break;
    case "fccref":
      {
        fccrefField.value.value = e.value;
      }
      break;
    case "consumer_no":
      {
        consumerNoField.value.value = e.value;
      }
      break;
    case "document_received_from_branch":
      {
        documentReceivedFromBranchField.value.value = e.value;
      }
      break;
    case "document_received_from_teller":
      {
        documentReceivedFromTellerField.value.value = e.value;
      }
      break;
    case "operated_date":
      {
        operatedDateField.value.value = e.value;
      }
      break;
    case "customer_fill_form_date":
      {
        customerFillFormDateField.value.value = e.value;
      }
      break;
    case "document_received_date":
      {
        documentReceivedDateField.value.value = e.value;
      }
      break;
    case "amount":
      {
        amountField.value.value = e.value;
      }
      break;
    case "fee_ref":
      {
        feeRefField.value.value = e.value;
      }
      break;
    case "is_cost_fee":
      {
        isCostFeeField.value.value = e.value;
        if (isCostFeeField.value.value) {
          feeRefField.value.isNull = true;
        } else {
          feeRefField.value.isNull = false;
        }
      }
      break;
    case "adjust_options":
      {
        adjustOptionsField.value.value = e.value;
      }
      break;
    case "remark":
      {
        remarkField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          remarkField.value.value = e.value;
        }
      }
      break;
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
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
    formData.append("status", "P");
    formData.append("dateLog", dayjs().format(dateStr.date));
    formData.append("userCreate", fetchJwtToken(authToken)["sub"] || "");

    const resCreated = await $bpFetch<Response<any>>(apiPath.modificationDocument.createOne, {
      credentials: "omit",
      ignoreResponseError: true,
      method: "POST",
      body: formData,
    });

    if (!resCreated.errors) {
      addToast(message.created, "success");
      isCreatedDialogOpen.value = false;
      const dataTableFiltersCurrent = dataTableFilters.value;

      resetOffset();

      dataTableFilters.value = {
        ...dataTableFiltersCurrent,
      };

      modificationDocumentRefresh();
    } else {
      addToast(JSON.stringify(resCreated.errors), "error");
    }
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {}

function handleFormOnHidden(e: any) {
  providerGroupField.value.value = "";
  providerCodeField.value.value = "";
  fccrefField.value.value = "";
  consumerNoField.value.value = "";

  documentReceivedFromBranchField.value.value = "";
  documentReceivedFromTellerField.value.value = "";

  operatedDateField.value.value = "";
  customerFillFormDateField.value.value = "";
  documentReceivedDateField.value.value = "";
  amountField.value.value = null;

  feeRefField.value.value = "";
  feeRefField.value.isNull = false;

  isCostFeeField.value.value = false;

  adjustOptionsField.value.value = "";

  remarkField.value.value = "";
  remarkField.value.canBeNull = undefined;
  remarkField.value.isNull = false;

  documentFileField.value.value = "";
  documentFileField.value.label = "ອັບໂຫລດ ເອກະສານ";
  documentFileField.value.defaultValue = undefined;
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  isUpdating.value = true;
  try {
    const resUpdated = await $bpFetch<Response<any>>(
      apiPath.modificationDocument.updateOne + "/" + idActiveUpdated.value,
      {
        ignoreResponseError: true,
        method: "PUT",
        body: {},
      },
    );

    if (!resUpdated.errors) {
      addToast(message.updated, "success");
      isUpdatedDialogOpen.value = false;

      dataTableFilters.value = {
        ...dataTableFilters.value,
      };
      modificationDocumentRefresh();
    } else {
      addToast(JSON.stringify(resUpdated.errors), "error");
    }
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  providerGroupField.value.value =
    providerGroupField.value.options?.find((v) => v.id === data.value[e]?.providerGroup) || "";
  providerCodeField.value.value =
    providerCodeField.value.options?.find((v) => v.id === data.value[e]?.providerCode) || "";
  fccrefField.value.value = data.value[e]?.fccref || "";
  consumerNoField.value.value = data.value[e]?.consumerNo || "";
  documentReceivedFromBranchField.value.value =
    documentReceivedFromBranchField.value.options?.find(
      (v) => v.id === data.value[e]?.branchName,
    ) || "";
  documentReceivedFromTellerField.value.value = data.value[e]?.userId || "";
  operatedDateField.value.value = data.value[e]?.paidDate
    ? dayjs(data.value[e]?.paidDate).toDate()
    : "";
  customerFillFormDateField.value.value = data.value[e]?.formDate
    ? dayjs(data.value[e]?.formDate).toDate()
    : "";
  documentReceivedDateField.value.value = data.value[e]?.receiptDate
    ? dayjs(data.value[e]?.receiptDate).toDate()
    : "";
  amountField.value.value = data.value[e]?.paidAmount || "";
  isCostFeeField.value.value = data.value[e]?.feeCharge === "Y" ? true : false;
  feeRefField.value.value = data.value[e]?.feeRef || "";
  if (isCostFeeField.value.value) {
    feeRefField.value.isNull = true;
  }
  adjustOptionsField.value.value =
    modificationDocumentAdjustOptions.find((v) => v.id === data.value[e]?.adjustOption) || "";

  remarkField.value.value = data.value[e]?.remark || "";
  remarkField.value.canBeNull = true;
  remarkField.value.isNull = false;

  const documentFilePath = data.value[e]?.pathFile;
  if (documentFilePath) {
    documentFileField.value.label = documentFileField.value.label + ` (ຕ້ອງການປ່ຽນແປງໄຟລ໌?)`;
  }
  documentFileField.value.defaultValue = documentFilePath
    ? `${apiBpFileUploadUrl}${documentFilePath}`
    : "";
}

async function handleDeleteOne(index: number) {
  const res = await $bpFetch<Response<any>>(apiPath.modificationDocument.delete + "?id=" + "1", {
    ignoreResponseError: true,
    method: "DELETE",
  });

  if (!res.errors) {
    addToast(message.deleted, "success");
    resetOffset();

    dataTableFilters.value = {
      ...dataTableFilters.value,
    };

    modificationDocumentRefresh();
  } else {
    addToast(JSON.stringify(res.errors), "error");
  }
}

async function handleDeleteAll(indexes: number[]) {
  const ids = [1];
  const res = await $bpFetch<Response<any>>(
    apiPath.modificationDocument.delete +
      qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deleted, "success");
    resetOffset();
    dataTableFilters.value = {
      ...dataTableFilters.value,
    };
    modificationDocumentRefresh();
  } else {
    addToast(JSON.stringify(res.errors), "error");
  }
}

function handleExportXlsxTableData() {
  exportTableToExcelFromJson(data.value);
}

function handleAction(e: any) {
  switch (e.action) {
    case "display":
      {
        openNewTab(apiBpFileUploadUrl + data.value[e.index]?.pathFile);
      }
      break;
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
    <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
    <template v-else>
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
        :numberOfRowPerPage
        :currentPage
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
        :is-creating
        :is-updating
      />
    </template>
  </PreLoad>
</template>
<style>
.filter-popper .v-popper__inner {
  overflow: unset;
}
.sort-popper .v-popper__inner {
  overflow: unset;
}
</style>
