<script setup lang="tsx">
import Null from "@/components/feature/Null.vue";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiBpFileUploadUrl, apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs, { filterBetweenDates } from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import type { DynamicField } from "@/types/field";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { createColumnHelper } from "@tanstack/vue-table";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import useDataTable from "~/composables/useDataTable";
import type Branch from "~/interfaces/models/branch.model";
import type ModificationDocument from "~/interfaces/models/modificationDocument.model";
import {
  contractType,
  generateContractDocumentReadableStatus,
  generateModificationDocumentReadableStatus,
  modificationDocumentStatus,
} from "~/interfaces/models/modificationDocument.model";
import { RoleSystem } from "~/interfaces/models/role.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { dynamicMultiSort } from "~/utils/array";
import { fetchPaginatedData } from "~/utils/data";
import { generateBreadcrumb } from "~/utils/feature";
import { openNewTab } from "~/utils/file";
import { hasAtLeastOnePermissionOrRole } from "~/utils/permission";
import { exportTableToExcelFromJson } from "~/utils/xlsx";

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

const { $ppFetch, $bpFetch } = useNuxtApp();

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
  data: contractDocumentData,
  status,
  execute: modificationDocumentExecute,
  refresh: modificationDocumentRefresh,
} = useAsyncData(`mdData:${dataTableFilters.value}`, () =>
  $bpFetch<ModificationDocument[]>(apiPath.contractDocument.getAll, {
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
  }),
);

const { data: providerGroupSelectors } = useAsyncData(`providerGroupSelectors`, () =>
  $bpFetch<string[]>(apiPath.providerGroup.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const { data: branchSelectors } = useAsyncData(`branchSelectors`, () =>
  $bpFetch<Branch[]>(apiPath.branch.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const defaultData = ref<ModificationDocument[]>([]);

const isAllowedChangeDefaultData = ref<boolean>(false);

watch([contractDocumentData], () => {
  if (
    !isAllowedChangeDefaultData.value &&
    contractDocumentData.value &&
    contractDocumentData.value.length > 0
  ) {
    defaultData.value = contractDocumentData.value;
    isAllowedChangeDefaultData.value = true;
  }
});

const data = computed(() => {
  const baseData = (contractDocumentData.value || []).map((v, i) => {
    return {
      ...v,
      no:
        i +
        1 +
        (currentPage.value - 1) * dataTableFilters.value.limit -
        (dataTableFilters.value.offset || 0).toString(),
      readable_status: generateModificationDocumentReadableStatus(v.status)?.context,
      readable_contract_option: generateContractDocumentReadableStatus(v.status)?.context,
      readable_date_log: dayjs(v.dateLog).format(dateStr.readableDate),
      readable_sign_contract_date: dayjs(v.signContractDate).format(dateStr.readableDate),
      readable_end_contract_date: dayjs(v.endContractDate).format(dateStr.readableDate),
      readable_paid_amount: Number(v.paidAmount).toLocaleString(),
    };
  });

  const sortedData = dynamicMultiSort(baseData, [
    { key: "no", order: dataTableFilters.value.sort_by_no },
    { key: "providerGroup", order: dataTableFilters.value.sort_by_provider_group },
    { key: "providerCode", order: dataTableFilters.value.sort_by_provider_code },
    { key: "branchName", order: dataTableFilters.value.sort_by_branch_name },
    { key: "contractId", order: dataTableFilters.value.sort_by_contract_id },
    { key: "contractName", order: dataTableFilters.value.sort_by_contract_name },
    { key: "signContractDate", order: dataTableFilters.value.sort_by_sign_contract_date },
    { key: "endContractDate", order: dataTableFilters.value.sort_by_end_contract_date },
    { key: "contractOption", order: dataTableFilters.value.sort_by_contract_option },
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
  columnHelper.accessor("branchName", {
    id: "branch_name",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ສາຂາທີ່ເຊັນສັນຍາ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("contractId", {
    id: "contract_id",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ເລກທີສັນຍາ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("contractName", {
    id: "contract_name",
    cell: (info) => info.getValue(),
    header: () => "ຫົວຂໍ້ສັນຍາ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("signContractDate", {
    id: "sign_contract_date",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ວັນທີ່ເຊັນສັນຍາ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("endContractDate", {
    id: "end_contract_date",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ວັນທີ່ສິ້ນສຸດສັນຍາ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("contractOption", {
    id: "contract_option",
    cell: (info) => {
      const readableStatus = generateContractDocumentReadableStatus(
        info.row.original.contractOption || "",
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
    header: () => "ປະເພດສັນຍາ",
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

const branchNameFieldSort = ref<DynamicField>({
  id: "branch_name",
  name: "sort_by_branch_name",
  type: "sort",
  label: "Branch",
  value: "",
});

const contractIdFieldSort = ref<DynamicField>({
  id: "contract_id",
  name: "sort_by_contract_id",
  type: "sort",
  label: "Contract ID",
  value: "",
});

const contractNameFieldSort = ref<DynamicField>({
  id: "contract_name",
  name: "sort_by_contract_name",
  type: "sort",
  label: "Contract Name",
  value: "",
});

const signContractDateFieldSort = ref<DynamicField>({
  id: "sign_contract_date",
  name: "sort_by_sign_contract_date",
  type: "sort",
  label: "Sign Contract Date",
  value: "",
});

const endContractDateFieldSort = ref<DynamicField>({
  id: "end_contract_date",
  name: "sort_by_end_contract_date",
  type: "sort",
  label: "End Contract Date",
  value: "",
});

const contractOptionFieldSort = ref<DynamicField>({
  id: "contract_option",
  name: "sort_by_contract_option",
  type: "sort",
  label: "Contract Option",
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
    contractDocumentData.value = data.value?.filter((v) => {
      return (
        v.providerGroup.includes(filterGlobalValue) ||
        v.providerCode.includes(filterGlobalValue) ||
        v.branchName.includes(filterGlobalValue) ||
        v.contractId?.includes(filterGlobalValue) ||
        v.contractName?.includes(filterGlobalValue) ||
        v.adjustOption?.includes(filterGlobalValue) ||
        v.readable_status?.includes(filterGlobalValue) ||
        v.readable_contract_option?.includes(filterGlobalValue) ||
        v.signContractDate?.includes(filterGlobalValue) ||
        v.endContractDate?.includes(filterGlobalValue)
      );
    });
  } else {
    contractDocumentData.value = defaultData.value;
  }

  if (contractDocumentData.value && contractDocumentData.value.length > 0) {
    rowStatus.value = "found";
    totalCountMenus.value = contractDocumentData.value.length.toString();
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
    case "sort_by_branch_name":
      {
        branchNameFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_contract_id":
      {
        contractIdFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_contract_name":
      {
        contractNameFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_sign_contract_date":
      {
        signContractDateFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_end_contract_date":
      {
        endContractDateFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_contract_option":
      {
        contractOptionFieldSort.value.value = e.value;
      }
      break;
  }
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
      contractDocumentData.value = data.value.filter((v) => {
        return filterBetweenDates({
          startDate: e.filter_date_between_by_uploaded_at[0],
          endDate: e.filter_date_between_by_uploaded_at[1],
          middleDate: v.dateLog,
        });
      });
    }
    if (!e.filter_date_between_by_uploaded_at) {
      if (!(contractDocumentData.value && contractDocumentData.value.length > 0)) {
        contractDocumentData.value = defaultData.value;
      }
    }
  }

  if (contractDocumentData.value && contractDocumentData.value.length > 0) {
    rowStatus.value = "found";
    totalCountMenus.value = contractDocumentData.value.length.toString();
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
  branchNameFieldSort.value.value = "";
  contractIdFieldSort.value.value = "";
  contractNameFieldSort.value.value = "";
  signContractDateFieldSort.value.value = "";
  endContractDateFieldSort.value.value = "";
  contractOptionFieldSort.value.value = "";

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
  type: "string",
  label: "ລະຫັດຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ລະຫັດຜູ້ໃຫ້ບໍລິການ",
    class: "h-[40px]",
  },
});

const branchContractField = ref<DynamicField>({
  name: "branch_contract",
  type: "selector",
  label: "ສາຂາທີ່ເຊັນສັນຍາ",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "ສາຂາທີ່ເຊັນສັນຍາ",
    class: "h-[40px]",
  },
});

const contractNumberField = ref<DynamicField>({
  name: "contract_number",
  type: "string",
  label: "ເລກທີສັນຍາ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ເລກທີສັນຍາ",
    class: "h-[40px]",
  },
});

const contractNameField = ref<DynamicField>({
  name: "contract_name",
  type: "string",
  label: "ຫົວຂໍ້ສັນຍາ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ຫົວຂໍ້ສັນຍາ",
    class: "h-[40px]",
  },
});

const signContractDateField = ref<DynamicField>({
  name: "sign_contract_date",
  type: "date",
  label: "ວັນທີ່ ເຊັນສັນຍາ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-2",
  },
  inputAttributes: {
    appendTo: "body",
    label: "name",
    placeholder: "ວັນທີ່ ເຊັນສັນຍາ",
    class: "h-[40px]",
  },
});

const endContractDateField = ref<DynamicField>({
  name: "end_contract_date",
  type: "date",
  label: "ວັນທີ່ ສິ້ນສຸດສັນຍາ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-2",
  },
  inputAttributes: {
    appendTo: "body",
    label: "name",
    placeholder: "ວັນທີ່ ສິ້ນສຸດສັນຍາ",
    class: "h-[40px]",
  },
});

const startContractDateField = ref<DynamicField>({
  name: "start_contract_date",
  type: "date",
  label: "ວັນທີ່ ເປີດນໍາໃຊ້",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-2",
  },
  inputAttributes: {
    appendTo: "body",
    label: "name",
    placeholder: "ວັນທີ່ ເປີດນໍາໃຊ້",
    class: "h-[40px]",
  },
});

const phoneNumberField = ref<DynamicField>({
  name: "phone_number",
  type: "string",
  label: "ເບີ​ໂທລະ​ສັບ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-3",
  },
  inputAttributes: {
    placeholder: "ເບີ​ໂທລະ​ສັບ",
    class: "h-[40px]",
  },
});

const contractTypeField = ref<DynamicField>({
  name: "contract_type",
  type: "selector",
  label: "ປະເພດສັນຍາ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-3",
  },
  options: contractType,
  inputAttributes: {
    label: "name",
    placeholder: "ປະເພດສັນຍາ",
    class: "h-[40px]",
  },
});

const contractFileField = ref<DynamicField>({
  name: "contract_file",
  type: "file",
  label: "ອັບໂຫລດ ສັນຍາ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  fieldWrapperAttributes: {
    class: "h-[40px]",
  },
  inputAttributes: {
    placeholder: "ອັບໂຫລດ ສັນຍາ",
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

const idActiveUpdated = ref();

watch(providerGroupSelectors, () => {
  providerGroupField.value.options = (providerGroupSelectors.value || []).map((v) => {
    return {
      id: v,
      name: v,
    };
  });
});

watch(branchSelectors, () => {
  branchContractField.value.options = (branchSelectors.value || []).map((v) => {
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
    case "branch_contract":
      {
        branchContractField.value.value = e.value;
      }
      break;
    case "contract_number":
      {
        contractNumberField.value.value = e.value;
      }
      break;
    case "contract_name":
      {
        contractNameField.value.value = e.value;
      }
      break;
    case "sign_contract_date":
      {
        signContractDateField.value.value = e.value;
      }
      break;
    case "end_contract_date":
      {
        endContractDateField.value.value = e.value;
      }
      break;
    case "start_contract_date":
      {
        startContractDateField.value.value = e.value;
      }
      break;
    case "phone_number":
      {
        phoneNumberField.value.value = e.value;
      }
      break;
    case "contract_type":
      {
        contractTypeField.value.value = e.value;
      }
      break;
    case "contract_file":
      {
        contractFileField.value.value = e.value;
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
    console.log(e);
    /* const resCreated = await $ppFetch<Response<any>>(apiPath.modificationDocument.createOne, {
      ignoreResponseError: true,
      method: "post",
      body: {
        title: e.title,
        ...(e.url && {
          url: e.url,
        }),
        ...(e.icon && {
          icon: e.icon,
        }),
        ...(e.order_number && {
          order_number: e.order_number,
        }),
        ...(e.parent_modificationDocument.id && {
          parent_id: e.parent_modificationDocument.id,
        }),
        ...(e.role && {
          role_id: e.role.id,
        }),
      },
    });

    if (!resCreated.errors) {
      addToast(message.created, "success");
      isCreatedDialogOpen.value = false;
      const dataTableFiltersCurrent = dataTableFilters.value;

      resetOffset();

      dataTableFilters.value = {
        ...dataTableFiltersCurrent,
      };
    } else {
      addToast(JSON.stringify(resCreated.errors), "error");
    } */
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {}

async function handleUpdatedFormFieldsSubmit(e: any) {
  isUpdating.value = true;
  try {
    console.log(e);
    /* const resUpdated = await $ppFetch<Response<any>>(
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
      sideBarStore.fetchSideBar();
    } else {
      addToast(JSON.stringify(resUpdated.errors), "error");
    } */
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  providerGroupField.value.value =
    providerGroupField.value.options?.find((v) => v.id === data.value[e]?.providerGroup) || "";
  providerCodeField.value.value = data.value[e]?.providerCode || "";
  branchContractField.value.value =
    branchContractField.value.options?.find((v) => v.id === data.value[e]?.branchName) || "";
  contractNumberField.value.value = data.value[e]?.contractId || "";
  contractNameField.value.value = data.value[e]?.contractName || "";
  signContractDateField.value.value = data.value[e]?.signContractDate || "";
  endContractDateField.value.value = data.value[e]?.endContractDate || "";
  startContractDateField.value.value = data.value[e]?.effectiveDate
    ? dayjs(data.value[e]?.effectiveDate).toDate()
    : "";
  phoneNumberField.value.value = data.value[e]?.tel || "";
  contractTypeField.value.value =
    contractType.find((v) => v.id === data.value[e]?.contractOption) || "";

  remarkField.value.value = data.value[e]?.remark || "";
  remarkField.value.canBeNull = true;
  remarkField.value.isNull = false;

  const contractFilePath = data.value[e]?.pathFile;
  if (contractFilePath) {
    contractFileField.value.label = contractFileField.value.label + ` (ຕ້ອງການປ່ຽນແປງໄຟລ໌?)`;
  }

  contractFileField.value.value = contractFilePath || "";
  contractFileField.value.defaultValue = contractFilePath
    ? `${apiBpFileUploadUrl}${contractFilePath}`
    : "";
}

function handleFormOnHidden(e: any) {
  providerGroupField.value.value = "";
  providerCodeField.value.value = "";
  branchContractField.value.value = "";
  contractNumberField.value.value = "";
  contractNameField.value.value = "";
  signContractDateField.value.value = "";
  endContractDateField.value.value = "";
  startContractDateField.value.value = "";
  phoneNumberField.value.value = "";
  contractTypeField.value.value = "";
  remarkField.value.value = "";

  remarkField.value.value = data.value[e]?.remark || "";
  remarkField.value.canBeNull = false;
  remarkField.value.isNull = false;

  contractFileField.value.value = data.value[e]?.pathFile || "";
  contractFileField.value.label = "ອັບໂຫລດ ເອກະສານ";
  contractFileField.value.defaultValue = undefined;
}

async function handleDeleteOne(index: number) {
  const res = await $ppFetch<Response<any>>(apiPath.modificationDocument.delete + "?id=" + "1", {
    ignoreResponseError: true,
    method: "DELETE",
  });

  if (!res.errors) {
    addToast(message.deleted, "success");
    const dataTableFiltersCurrent = dataTableFilters.value;
    resetOffset();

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
  const ids = [1];
  const res = await $ppFetch<Response<any>>(
    apiPath.modificationDocument.delete +
      qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deleted, "success");
    const dataTableFiltersCurrent = dataTableFilters.value;
    resetOffset();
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
    apiPath.modificationDocument.delete + "/forever?id=" + "1",
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deletedForever, "success");
    const dataTableFiltersCurrent = dataTableFilters.value;
    resetOffset();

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
  const ids = [1];
  const res = await $ppFetch<Response<any>>(
    apiPath.modificationDocument.delete +
      "/forever" +
      qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deletedForever, "success");
    const dataTableFiltersCurrent = dataTableFilters.value;
    resetOffset();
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
    { name: "ອັບໂຫລດ ເອກະສານ ສັນຍາ", url: "/upload-contract-documents" },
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
          form: { class: `grid grid-cols-2 gap-y-3 md-grid-cols-6 md:gap-3` },
          dialog: { style: { width: '850px' } },
        }"
        :update-form="{
          form: { class: `grid grid-cols-2 gap-y-3 md-grid-cols-6 md:gap-3` },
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
        disabled-filter
        :fieldsSort="[
          noFieldSort,
          providerGroupFieldSort,
          providerCodeFieldSort,
          branchNameFieldSort,
          contractIdFieldSort,
          contractNameFieldSort,
          signContractDateFieldSort,
          endContractDateFieldSort,
          contractOptionFieldSort,
        ]"
        :numberOfRowPerPage
        :currentPage
        v-model:isCreatedDialogOpen="isCreatedDialogOpen"
        v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
        :createdFormFields="[
          providerGroupField,
          providerCodeField,
          branchContractField,
          contractNumberField,
          contractNameField,
          signContractDateField,
          endContractDateField,
          startContractDateField,
          phoneNumberField,
          contractTypeField,
          contractFileField,
          remarkField,
        ]"
        :updatedFormFields="[
          providerGroupField,
          providerCodeField,
          branchContractField,
          contractNumberField,
          contractNameField,
          signContractDateField,
          endContractDateField,
          startContractDateField,
          phoneNumberField,
          contractTypeField,
          contractFileField,
          remarkField,
        ]"
        @exportXlsxTableData="handleExportXlsxTableData"
        @handle-action="handleAction"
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
