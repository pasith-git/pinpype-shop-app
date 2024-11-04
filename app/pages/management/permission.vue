<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import Null from "@/components/feature/Null.vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Permission from "@/interfaces/models/permission.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createPermissionSchema, updatePermissionSchema } from "@/schemas/permission.schema";
import type DataTableFilter from "@/types/dataTableFilter";
import type { DynamicField } from "@/types/field";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import { RoleSystem } from "~/interfaces/models/role.model";
import { usePreAuthStore } from "~/store/preAuth";
import { useFeatureStore } from "~/store/feature";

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

const totalCountPermissions = ref("");
const numberOfRowPerPage = ref(10);
const {
  data: permissionData,
  status,
  refresh: permissionRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Permission[]>>(apiPath.permission.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountPermissions.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountPermissions.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError() {
      rowStatus.value = "not found";
    },
    onRefresh() {
      permissionRefresh();
    },
  }),
);

watch(dataTableFilters, () => {
  permissionRefresh();
});

const currentPage = ref(1);

const data = computed(() => {
  const result = (permissionData.value?.data || []).map((value, index) => ({
    no: dataTableFilters.value.limit
      ? (index + 1 + (currentPage.value - 1) * dataTableFilters.value.limit).toString()
      : (index + 1).toString(),
    ...value,
    readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
    readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
  }));
  return result;
});

const columnHelper = createColumnHelper<Permission>();

const expandColumn = columnHelper.accessor("expand", {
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
    header: () => "Name",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("description", {
    id: "description",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Description",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("readable_created_at", {
    id: "readable_created_at",
    cell: (info) => info.getValue(),
    header: () => "Created at",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("readable_updated_at", {
    id: "readable_updated_at",
    cell: (info) => info.getValue(),
    header: () => "Updated at",
    footer: (props) => props.column.id,
  }),
];

const permissionColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  permissionColumns.value = [
    ...(rowStatus.value === "found" ? [selectColumn] : []),
    ...mainColumns,
  ];
});

const namefieldFilter = ref<DynamicField>({
  name: "filter_like_by_name",
  type: "string",
  label: "Name",
  value: "",
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40]",
  },
});

const descriptionFieldFilter = ref<DynamicField>({
  name: "filter_like_by_description",
  type: "string",
  label: "Description",
  value: "",
  inputAttributes: {
    placeholder: "Description",
    class: "h-[40]",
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
  label: "name",
  value: "",
});

const descriptionFieldSort = ref<DynamicField>({
  name: "sort_by_description",
  type: "sort",
  label: "description",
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
        namefieldFilter.value.value = e.value;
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
  namefieldFilter.value.value = "";
  descriptionFieldFilter.value.value = "";
  createdAtBetweenFieldFilter.value.value = "";
  updatedAtBetweenFieldFilter.value.value = "";

  nameFieldSort.value.value = "";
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

  numberOfRowPerPage.value = e === "ALL" ? parseInt(totalCountPermissions.value) : e;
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
    class: "h-[40]",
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
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40]",
  },
});

const descriptionUpdatedField = ref<DynamicField>({
  name: "description",
  type: "textarea",
  label: "Description",
  value: "",
  canBeNull: true,
  isNull: false,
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
    const res = await $ppFetch<Response<any>>(apiPath.permission.createOne, {
      ignoreResponseError: true,
      method: "post",
      body: {
        name: e.name,
        description: e.description || undefined,
        password: e.password,
      },
    });

    if (!res.errors) {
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
      addToast(JSON.stringify(res.errors), "error");
    }
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnHidden(e: any) {
  nameCreatedField.value.value = "";
  descriptionCreatedField.value.value = "";
}

function handleUpdatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "name":
      {
        nameUpdatedField.value.value = e.value;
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
  isUpdating.value = true;
  try {
    const res = await $ppFetch<Response<any>>(
      apiPath.permission.updateOne + "/" + idActiveUpdated.value,
      {
        ignoreResponseError: true,
        method: "PUT",
        body: {
          name: e.name,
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

    if (!res.errors) {
      addToast(message.updated, "success");
      isUpdatedDialogOpen.value = false;

      dataTableFilters.value = {
        ...dataTableFilters.value,
      };
    } else {
      addToast(JSON.stringify(res.errors), "error");
    }
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  idActiveUpdated.value = data.value[e]?.id || "";
  nameUpdatedField.value.value = data.value[e]?.name || "";
  descriptionUpdatedField.value.value = data.value[e]?.description || "";
}

function handleUpdatedFormOnHidden(e: any) {}

async function handleDeleteOne(index: number) {
  const res = await $ppFetch<Response<any>>(
    apiPath.permission.delete + "/" + data.value[index]?.id,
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
    apiPath.permission.delete +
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
    apiPath.permission.delete + "/" + data.value[index]?.id + "/permanent",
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
    apiPath.permission.delete +
      "/permanent" +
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
    { name: "permissions", url: "/management/permissions" },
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
        create-form-title="Create permission"
        update-form-title="Update permission"
        :rows="data"
        :rowStatus
        :columns="permissionColumns"
        :totalCount="totalCountPermissions"
        v-model:globalSearch="globalSearch"
        @globalSearchSubmit="handleGlobalSearchSubmit"
        :fieldsFilter="[
          namefieldFilter,
          descriptionFieldFilter,
          createdAtBetweenFieldFilter,
          updatedAtBetweenFieldFilter,
        ]"
        :fieldsSort="[nameFieldSort, descriptionFieldSort, createdAtFieldSort, updatedAtFieldSort]"
        :numberOfRowPerPage
        :currentPage
        v-model:isCreatedDialogOpen="isCreatedDialogOpen"
        v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
        :createdFormFields="[nameCreatedField, descriptionCreatedField]"
        :updatedFormFields="[nameUpdatedField, descriptionUpdatedField]"
        :createdFormSchema="createPermissionSchema"
        :updatedFormSchema="updatePermissionSchema"
        @createdFormFieldsChange="handleCreatedFormFieldsChange"
        @exportXlsxTableData="handleExportXlsxTableData"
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
