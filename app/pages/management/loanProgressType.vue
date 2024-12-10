<script setup lang="tsx">
import Null from "@/components/feature/Null.vue";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type LoanProgressType from "@/interfaces/models/loanProgressType.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import {
  createdLoanProgressTypeSchema,
  updatedLoanProgressTypeSchema,
} from "@/schemas/loanProgressType.schema";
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
import { Icon } from "@iconify/vue";
import type Role from "~/interfaces/models/role.model";

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const isRoleAllowed = computed(() =>
  hasAtLeastOnePermissionOrRole(
    [RoleSystem.SUPERADMIN],
    preAuth.activeUser.value?.role_names || [],
  ),
);

const isCreating = ref(false);
const isUpdating = ref(false);

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountLoanProgressTypes = ref("");
const numberOfRowPerPage = ref(10);
const {
  data: loanProgressTypeData,
  status,
  refresh: loanProgressTypeRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountLoanProgressTypes.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountLoanProgressTypes.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError() {
      rowStatus.value = "not found";
    },
    onRefresh() {
      loanProgressTypeRefresh();
    },
  }),
);

watch(dataTableFilters, () => {
  loanProgressTypeRefresh();
});

const { data: roleSelectors, refresh: refreshRoleSelector } = useAsyncData(
  `roleSelectors`,
  () =>
    $ppFetch<Response<Role[]>>(apiPath.role.getAll, {
      onRefresh() {
        refreshRoleSelector();
      },
      ignoreResponseError: true,
    }),
  {
    immediate: false,
  },
);

onMounted(() => {
  if (isRoleAllowed.value) {
    refreshRoleSelector();
  }
});

const currentPage = ref(1);

const data = computed(() => {
  const result = (loanProgressTypeData.value?.data || []).map((value, index) => ({
    no: dataTableFilters.value.limit
      ? (index + 1 + (currentPage.value - 1) * dataTableFilters.value.limit).toString()
      : (index + 1).toString(),
    readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
    readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
    ...value,
  }));
  return result;
});

const columnHelper = createColumnHelper<LoanProgressType>();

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
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("name", {
    id: "name",
    cell: (info) => info.getValue(),
    header: "Name",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("order_number", {
    id: "order_number",
    cell: (info) => info.getValue(),
    header: "Order number",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("description", {
    id: "description",
    cell: (info) => info.getValue() || h(Null),
    header: "Description",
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

const expandColumn = columnHelper.accessor("expand", {
  enableResizing: false,
  header: ({ table }) => {
    return (
      <button
        onClick={table.getToggleAllRowsExpandedHandler()}
        class={{ "flex items-center": true }}
      >
        <Icon
          icon={"fa-solid:angle-right"}
          class={{ "rotate-90": table.getIsAllRowsExpanded(), "flex items-center": true }}
        />
      </button>
    );
  },
  cell: ({ row }) => {
    return (
      <button onClick={row.getToggleExpandedHandler()} class={{ "flex items-center": true }}>
        <Icon
          icon={"fa-solid:angle-right"}
          class={{ "rotate-90": row.getIsExpanded(), "flex items-center": true }}
        />
      </button>
    );
  },
  footer: (props) => props.column.id,
});

const loanProgressTypeColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  loanProgressTypeColumns.value = [
    ...(rowStatus.value === "found" && isRoleAllowed.value ? [expandColumn] : []),
    ...(rowStatus.value === "found" ? [selectColumn] : []),
    ...mainColumns,
  ];
});

const nameFieldFilter = ref<DynamicField>({
  name: "filter_like_by_name",
  type: "string",
  label: "Name",
  value: "",
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const orderNumberFieldFilter = ref<DynamicField>({
  name: "filter_like_by_order_number",
  type: "string",
  label: "Order number",
  value: 0,
  inputAttributes: {
    placeholder: "Order number",
    class: "h-[40px]",
  },
});

const descriptionFieldFilter = ref<DynamicField>({
  name: "filter_like_by_description",
  type: "textarea",
  label: "Description",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Description",
    class: "h-[100px]",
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

const orderNumberFieldSort = ref<DynamicField>({
  name: "sort_by_order_number",
  type: "sort",
  label: "Order number",
  value: "",
});

const descriptionFieldSort = ref<DynamicField>({
  name: "sort_by_description",
  type: "sort",
  label: "Description",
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
    case "filter_like_by_order_number":
      {
        orderNumberFieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_description":
      {
        descriptionFieldFilter.value.value = e.value;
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
    case "sort_by_order_number":
      {
        orderNumberFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_description":
      {
        descriptionFieldSort.value.value = e.value;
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
  orderNumberFieldFilter.value.value = "";
  descriptionFieldFilter.value.value = "";
  createdAtBetweenFieldFilter.value.value = "";
  updatedAtBetweenFieldFilter.value.value = "";

  orderNumberFieldSort.value.value = "";
  descriptionFieldSort.value.value = "";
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

  numberOfRowPerPage.value = e === "ALL" ? parseInt(totalCountLoanProgressTypes.value) : e;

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
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const orderNumberCreatedField = ref<DynamicField>({
  name: "order_number",
  type: "number",
  label: "Order number",
  value: "",
  inputAttributes: {
    minFractionDigits: 0,
    maxFractionDigits: 0,
    placeholder: "Order number",
    class: "h-[40px]",
  },
});

const rolesCreatedField = ref<DynamicField>({
  name: "roles",
  type: "selector",
  label: "Roles",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    multiple: true,
    appendToBody: true,
    placeholder: "Roles",
    label: "name",
    class: "h-[40px]",
  },
});

const descriptionCreatedField = ref<DynamicField>({
  name: "description",
  type: "textarea",
  label: "Description",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Description",
    class: "h-[100px]",
  },
});

const idActiveUpdated = ref();

const nameUpdatedField = ref<DynamicField>({
  name: "name",
  type: "string",
  label: "Name",
  value: "",
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const rolesUpdatedField = ref<DynamicField>({
  name: "roles",
  type: "selector",
  label: "Roles",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    multiple: true,
    appendToBody: true,
    placeholder: "Roles",
    label: "name",
    class: "h-[40px]",
  },
});

const orderNumberUpdatedField = ref<DynamicField>({
  name: "order_number",
  type: "number",
  label: "Order number",
  value: "",
  isNull: false,
  canBeNull: true,
  inputAttributes: {
    minFractionDigits: 0,
    maxFractionDigits: 0,
    placeholder: "Order number",
    class: "h-[40px]",
  },
});

const descriptionUpdatedField = ref<DynamicField>({
  name: "description",
  type: "textarea",
  label: "Description",
  value: "",
  isNull: false,
  canBeNull: true,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Description",
    class: "h-[100px]",
  },
});

function handleCreatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "name":
      {
        nameCreatedField.value.value = e.value;
      }
      break;
    case "order_number":
      {
        orderNumberCreatedField.value.value = e.value;
      }
      break;
    case "roles":
      {
        rolesCreatedField.value.value = e.value;
      }
      break;
    case "description":
      {
        descriptionCreatedField.value.value = e.value;
      }
      break;
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  isCreating.value = true;
  try {
    const resCreated = await $ppFetch<Response<any>>(apiPath.loanProgressType.createOne, {
      ignoreResponseError: true,
      method: "post",
      body: {
        name: e.name,
        order_number: e.order_number,
        role_ids: e.roles.map((role: any) => role.id),
        description: e.description,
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
  orderNumberCreatedField.value.value = null;
  rolesCreatedField.value.value = "";
  rolesCreatedField.value.options = [];
  descriptionCreatedField.value.value = "";
}

function handleUpdatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "name":
      {
        nameUpdatedField.value.value = e.value;
      }
      break;
    case "order_number":
      {
        orderNumberUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          orderNumberUpdatedField.value.value = e.value;
        }
      }
      break;
    case "roles":
      {
        rolesUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          rolesUpdatedField.value.value = e.value && e.value.length > 0 ? e.value : "";
        }
      }
      break;
    case "description":
      {
        descriptionUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          descriptionUpdatedField.value.value = e.value;
        }
      }
      break;
  }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  /* const loanProgressTypeGroups = data.value.find((value) => value.id === idActiveUpdated.value)?.groups; */
  isUpdating.value = true;
  try {
    const resUpdated = await $ppFetch<Response<any>>(
      apiPath.loanProgressType.updateOne + "/" + idActiveUpdated.value,
      {
        ignoreResponseError: true,
        method: "PUT",
        body: {
          ...(e.name && {
            name: e.name,
          }),
          order_number: e.order_number,
          ...(rolesUpdatedField.value.isNull
            ? {
                clear_roles: true,
              }
            : {
                ...(e.roles && {
                  role_ids: e.roles.map((role: any) => role.id),
                }),
              }),
          ...(descriptionUpdatedField.value.isNull
            ? {
                clear_description: true,
              }
            : {
                ...(e.description && {
                  description: e.description,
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
function handleCreatedFormOnUpdatingData() {
  rolesCreatedField.value.options = roleSelectors.value?.data || [];
}

function handleUpdatedFormOnUpdatingData(e: any) {
  idActiveUpdated.value = data.value[e]?.id || "";
  nameUpdatedField.value.value = data.value[e]?.name || "";
  orderNumberUpdatedField.value.value = data.value[e]?.order_number || 0;

  const userRoles = filterArrayObjectByKey(
    roleSelectors.value?.data || [],
    data.value[e]?.roles || [],
    "id",
  ).map((role) => ({ id: role.id, name: role.name }));

  rolesUpdatedField.value.value = userRoles.length > 0 ? userRoles : "";
  rolesUpdatedField.value.options = roleSelectors.value?.data || [];
  descriptionUpdatedField.value.value = data.value[e]?.description || "";
}

function handleUpdatedFormOnHidden(e: any) {
  idActiveUpdated.value = "";
  nameUpdatedField.value.value = "";
  orderNumberUpdatedField.value.value = 0;
  rolesUpdatedField.value.value = "";
  rolesUpdatedField.value.options = [];
  descriptionUpdatedField.value.value = "";
}

async function handleDeleteOne(index: number) {
  const res = await $ppFetch<Response<any>>(
    apiPath.loanProgressType.delete + "?id=" + data.value[index]?.id,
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
    apiPath.loanProgressType.delete +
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
    apiPath.loanProgressType.delete + "/forever" + "?id=" + data.value[index]?.id,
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
    apiPath.loanProgressType.delete +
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

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "loan progress types", url: "/management/loan-progress-types" },
  ]),
);
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <DataTable
      create-form-title="Create loan progress type"
      update-form-title="Update loan progress type"
      :childTables="[{ accessor: 'roles', title: 'roles', type: 'array', columns: ['name'] }]"
      :rows="data"
      :rowStatus
      :columns="loanProgressTypeColumns"
      :totalCount="totalCountLoanProgressTypes"
      v-model:globalSearch="globalSearch"
      @globalSearchSubmit="handleGlobalSearchSubmit"
      :fieldsFilter="[
        nameFieldFilter,
        orderNumberFieldFilter,
        descriptionFieldFilter,
        createdAtBetweenFieldFilter,
        updatedAtBetweenFieldFilter,
      ]"
      :fieldsSort="[
        nameFieldSort,
        orderNumberFieldSort,
        descriptionFieldSort,
        createdAtFieldSort,
        updatedAtFieldSort,
      ]"
      :numberOfRowPerPage
      :currentPage
      v-model:isCreatedDialogOpen="isCreatedDialogOpen"
      v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
      :createdFormFields="[
        nameCreatedField,
        orderNumberCreatedField,
        rolesCreatedField,
        descriptionCreatedField,
      ]"
      :updatedFormFields="[
        nameUpdatedField,
        orderNumberUpdatedField,
        rolesUpdatedField,
        descriptionUpdatedField,
      ]"
      :createdFormSchema="createdLoanProgressTypeSchema"
      :updatedFormSchema="updatedLoanProgressTypeSchema"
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
  </PreLoad>
</template>
