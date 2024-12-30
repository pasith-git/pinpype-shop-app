<script setup lang="tsx">
import Null from "@/components/feature/Null.vue";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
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
  modificationDocumentStatus,
} from "~/interfaces/models/modificationDocument.model";
import { RoleSystem } from "~/interfaces/models/role.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";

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

const mutatedProviderGroupSelectors = computed(() =>
  (providerGroupSelectors.value || []).map((v) => {
    return {
      id: v,
      name: v,
    };
  }),
);

const { data: branchSelectors } = useAsyncData(`branchSelectors`, () =>
  $bpFetch<Branch[]>(apiPath.branch.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const mutatedBranchSelectors = computed(() =>
  (branchSelectors.value || []).map((v) => {
    return {
      id: v.branchCode,
      name: `${v.branchCode} ${v.branchNameEN}`,
    };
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
        v.fccref.includes(filterGlobalValue) ||
        v.consumerNo.includes(filterGlobalValue) ||
        v.paidAmount.includes(filterGlobalValue) ||
        v.adjustOption.includes(filterGlobalValue) ||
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

const providerGroupCreatedField = ref<DynamicField>({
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

const providerCodeCreatedField = ref<DynamicField>({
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

const fccrefCreatedField = ref<DynamicField>({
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

const idConstractPhoneNumberCreatedField = ref<DynamicField>({
  name: "id_constract_phone_number",
  type: "string",
  label: "ເລກລະຫັດ/ເລກສັນຍາ/ເບີໂທ",
  value: "",
  inputAttributes: {
    placeholder: "ເລກລະຫັດ/ເລກສັນຍາ/ເບີໂທ",
    class: "h-[40px]",
  },
});

const idConstractPhoneNumberCreatedField = ref<DynamicField>({
  name: "id_constract_phone_number",
  type: "string",
  label: "ເລກລະຫັດ/ເລກສັນຍາ/ເບີໂທ",
  value: "",
  inputAttributes: {
    placeholder: "ເລກລະຫັດ/ເລກສັນຍາ/ເບີໂທ",
    class: "h-[40px]",
  },
});

const urlCreatedField = ref<DynamicField>({
  name: "url",
  type: "string",
  label: "Url",
  value: "",
  inputAttributes: {
    placeholder: "Url",
    class: "h-[40px]",
  },
});

const iconCreatedField = ref<DynamicField>({
  name: "icon",
  type: "string",
  label: "Icon",
  value: "",
  inputAttributes: {
    placeholder: "Icon",
    class: "h-[40px]",
  },
});

const orderNumberCreatedField = ref<DynamicField>({
  name: "order_number",
  type: "number",
  label: "Order number",
  value: undefined,
  inputAttributes: {
    minFractionDigits: 0,
    maxFractionDigits: 0,
    placeholder: "Order number",
    class: "h-[40px]",
  },
});

const parentMenuCreatedField = ref<DynamicField>({
  name: "parent_modificationDocument",
  type: "selector",
  label: "Parent modificationDocument",
  value: "",
  options: [],
  inputAttributes: {
    appendToBody: true,
    placeholder: "Parent modificationDocument",
    label: "title",
    class: "h-[40px]",
  },
});

const subMenusCreatedField = ref<DynamicField>({
  name: "sub_modificationDocuments",
  type: "selector",
  label: "Sub modificationDocuments",
  value: "",
  options: [],
  inputAttributes: {
    multiple: true,
    appendToBody: true,
    placeholder: "Sub modificationDocuments",
    label: "title",
    class: "h-[40px]",
  },
});

const roleCreatedField = ref<DynamicField>({
  name: "role",
  type: "selector",
  label: "Role",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "h-[40px]",
  },
  inputAttributes: {
    appendToBody: true,
    placeholder: "Role",
    label: "name",
    class: "h-[40px]",
  },
});

const idActiveUpdated = ref();

const titleUpdatedField = ref<DynamicField>({
  name: "title",
  type: "string",
  label: "Title",
  value: "",
  inputAttributes: {
    placeholder: "Title",
    class: "h-[40px]",
  },
});

const urlUpdatedField = ref<DynamicField>({
  name: "url",
  type: "string",
  label: "Url",
  value: "",
  canBeNull: true,
  isNull: false,
  inputAttributes: {
    placeholder: "Url",
    class: "h-[40px]",
  },
});

const iconUpdatedField = ref<DynamicField>({
  name: "icon",
  type: "string",
  label: "Icon",
  value: "",
  canBeNull: true,
  isNull: false,
  inputAttributes: {
    placeholder: "Icon",
    class: "h-[40px]",
  },
});

const orderNumberUpdatedField = ref<DynamicField>({
  name: "order_number",
  type: "number",
  label: "Order number",
  value: undefined,
  inputAttributes: {
    minFractionDigits: 0,
    maxFractionDigits: 0,
    placeholder: "Order number",
    class: "h-[40px]",
  },
});

const parentMenuUpdatedField = ref<DynamicField>({
  name: "parent_modificationDocument",
  type: "selector",
  label: "Parent modificationDocument",
  value: "",
  canBeNull: true,
  isNull: false,
  options: [],
  inputAttributes: {
    appendToBody: true,
    placeholder: "Parent modificationDocument",
    label: "title",
    class: "h-[40px]",
  },
});

const subMenusUpdatedField = ref<DynamicField>({
  name: "sub_modificationDocuments",
  type: "selector",
  label: "Sub modificationDocuments",
  value: "",
  canBeNull: true,
  isNull: false,
  options: [],
  inputAttributes: {
    multiple: true,
    appendToBody: true,
    placeholder: "Sub modificationDocuments",
    label: "title",
    class: "h-[40px]",
  },
});

const roleUpdatedField = ref<DynamicField>({
  name: "role",
  type: "selector",
  label: "Role",
  value: "",
  canBeNull: true,
  isNull: false,
  options: [],
  fieldControllerAttributes: {
    class: "h-[40px]",
  },
  inputAttributes: {
    appendToBody: true,
    placeholder: "Role",
    label: "name",
    class: "h-[40px]",
  },
});

function handleCreatedFormFieldsChange(e: any) {
  switch (e.name) {
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  isCreating.value = true;
  try {
    const resCreated = await $ppFetch<Response<any>>(apiPath.modificationDocument.createOne, {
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
    }
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {
  providerGroupCreatedField.value.options = mutatedProviderGroupSelectors.value;
}

function handleCreatedFormOnHidden(e: any) {
  urlCreatedField.value.value = "";
  iconCreatedField.value.value = "";
  orderNumberCreatedField.value.value = undefined;
  parentMenuCreatedField.value.value = "";
  subMenusCreatedField.value.value = "";
  parentMenuCreatedField.value.options = [];
  subMenusCreatedField.value.options = [];
  roleCreatedField.value.value = "";
  roleCreatedField.value.options = [];
}

function handleUpdatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "title":
      {
        titleUpdatedField.value.value = e.value;
      }
      break;
    case "url":
      {
        urlUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          urlUpdatedField.value.value = e.value;
        }
      }
      break;
    case "icon":
      {
        iconUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          iconUpdatedField.value.value = e.value;
        }
      }
      break;
    case "order_number":
      {
        orderNumberUpdatedField.value.value = e.value;
      }
      break;
    case "parent_modificationDocument":
      {
        parentMenuUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          parentMenuUpdatedField.value.value = e.value;
        }
      }
      break;
    case "sub_modificationDocuments":
      {
        subMenusUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          subMenusUpdatedField.value.value = e.value;
        }
      }
      break;

    case "role":
      {
        roleUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          roleUpdatedField.value.value = e.value;
        }
      }
      break;
  }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  isUpdating.value = true;
  try {
    const resUpdated = await $ppFetch<Response<any>>(
      apiPath.modificationDocument.updateOne + "/" + idActiveUpdated.value,
      {
        ignoreResponseError: true,
        method: "PUT",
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
          ...(urlUpdatedField.value.isNull && {
            clear_url: true,
          }),
          ...(iconUpdatedField.value.isNull && {
            clear_icon: true,
          }),
          ...(parentMenuUpdatedField.value.isNull
            ? {
                clear_parent_modificationDocument: true,
              }
            : {
                ...(e.parent_modificationDocument.id && {
                  parent_id: e.parent_modificationDocument.id,
                }),
              }),
          ...(roleUpdatedField.value.isNull
            ? {
                clear_role: true,
              }
            : {
                ...(e.role && {
                  role_id: e.role.id,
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
      sideBarStore.fetchSideBar();
    } else {
      addToast(JSON.stringify(resUpdated.errors), "error");
    }
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  const parentMenu = {};

  /* const roleID = (data.value[e] as any)?.role_id; */

  /* const role = roleSelectors.value?.data.find((selector) => selector.id === roleID); */
}

function handleUpdatedFormOnHidden(e: any) {
  idActiveUpdated.value = "";
  titleUpdatedField.value.value = "";
  urlUpdatedField.value.value = "";
  iconUpdatedField.value.value = "";
  orderNumberUpdatedField.value.value = undefined;
  parentMenuUpdatedField.value.value = "";
  subMenusUpdatedField.value.value = "";
  parentMenuUpdatedField.value.options = [];
  subMenusUpdatedField.value.options = [];
  roleUpdatedField.value.value = "";
  roleUpdatedField.value.options = [];

  urlUpdatedField.value.isNull = false;
  iconUpdatedField.value.isNull = false;
  parentMenuUpdatedField.value.isNull = false;
  roleUpdatedField.value.isNull = false;
  subMenusUpdatedField.value.isNull = false;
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

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "modificationDocuments", url: "/management/modificationDocuments" },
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
        create-form-title="ເພິ່ມຂໍ້ມູນ"
        update-form-title="ອັບເດດຂໍ້ມູນ"
        :create-form="{
          form: { class: `grid grid-cols-2 gap-3 md-grid-cols-3 md:gap-3` },
          dialog: { style: { width: '850px' } },
        }"
        :update-form="{
          form: { class: `grid grid-cols-2 gap-3 md-grid-cols-3 md:gap-3` },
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
          providerGroupCreatedField,
          providerCodeCreatedField,
          fccrefCreatedField,
        ]"
        :updatedFormFields="[]"
        :createdFormSchema="createdMenuSchema"
        :updatedFormSchema="updatedMenuSchema"
        @exportXlsxTableData="handleExportXlsxTableData"
        @createdFormOnUpdatingData="handleCreatedFormOnUpdatingData"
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
