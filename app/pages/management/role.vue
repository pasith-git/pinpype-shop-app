<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import { h } from "vue";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";
import type Response from "~/interfaces/models/response.model";
import type Role from "~/interfaces/models/role.model";
import type DataTableFilter from "~/types/dataTableFilter";
import type { DynamicField } from "~/types/field";
import { useToast } from "~/lib/toast/useToast";
import * as zod from "zod";
import message from "~/constants/message.constant";
import dayjs from "~/helpers/dayjs.helper";
import { dateStr } from "~/constants/feature.constant";
import Null from "~/components/feature/Null.vue";
import qs from "qs";
import { createRoleSchema, updateRoleSchema } from "~/schemas/role.schema";

const { addToast } = useToast();

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const totalCountRoles = ref("");
const numberOfRowPerPage = ref(10);
const { data: roleData, status } = await useFetch<Response<Role[]>>(
  apiBaseUrl + apiPath.role.getAll,
  {
    query: dataTableFilters,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context) {
      totalCountRoles.value = context.response.headers.get("X-total-length") || "";
    },
  },
);

const currentPage = ref(1);

const data = computed(() => {
  const result = (roleData.value?.data || []).map((value, index) => ({
    no: (index + 1).toString(),
    ...value,
    readable_created_at: value.created_at,
    readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
  }));

  if (result.length > 0) {
    rowStatus.value = "found";
  } else {
    rowStatus.value = "not found";
  }
  return result;
});

const columnHelper = createColumnHelper<Role>();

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

const roleColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  roleColumns.value = [...(rowStatus.value === "found" ? [selectColumn] : []), ...mainColumns];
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
  label: "Text",
  value: "",
  inputAttributes: {
    placeholder: "Text",
    class: "h-[40]",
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
  }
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
  }
}

function handleFilterSubmit(e: any) {
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    ...e,
  }) as any;
}

function handleSortSubmit(e: any) {
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    ...e,
  }) as any;
}

function handleResetFilters(e: any) {
  nameFieldSort.value.value = "";
  namefieldFilter.value.value = "";
  descriptionFieldFilter.value.value = "";
  descriptionFieldSort.value.value = "";
  dataTableFilters.value = {
    limit: 10,
  };
}

function handlePageSelectionChange(e: any) {
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    limit: e,
  }) as any;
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
  const res = await $fetch<Response<any>>(apiBaseUrl + apiPath.role.createOne, {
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
        descriptionUpdatedField.value.value = e.value;
      }
      break;
  }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  const res = await $fetch<Response<any>>(
    apiBaseUrl + apiPath.role.updateOne + "/" + idActiveUpdated.value,
    {
      ignoreResponseError: true,
      method: "PUT",
      body: {
        name: e.name,
        description: e.description || undefined,
        ...(e.password && {
          password: e.password,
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
}

function handleUpdatedFormOnUpdatingData(e: any) {
  idActiveUpdated.value = data.value[e]?.id || "";
  nameUpdatedField.value.value = data.value[e]?.name || "";
  descriptionUpdatedField.value.value = data.value[e]?.description || "";
}

function handleUpdatedFormOnHidden(e: any) {}

async function handleDeleteOne(index: number) {
  const res = await $fetch<Response<any>>(
    apiBaseUrl + apiPath.role.delete + "/" + data.value[index]?.id,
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
  const res = await $fetch<Response<any>>(
    apiBaseUrl +
      apiPath.role.delete +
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
</script>
<template>
  <div class="staff-management h-full">
    <DataTable
      :rows="data"
      :rowStatus
      :columns="roleColumns"
      :totalCount="totalCountRoles"
      :fieldsFilter="[namefieldFilter, descriptionFieldFilter]"
      :fieldsSort="[nameFieldSort, descriptionFieldSort]"
      :numberOfRowPerPage
      :currentPage
      v-model:isCreatedDialogOpen="isCreatedDialogOpen"
      v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
      :createdFormFields="[nameCreatedField, descriptionCreatedField]"
      :updatedFormFields="[nameUpdatedField, descriptionUpdatedField]"
      :createdFormSchema="createRoleSchema"
      :updatedFormSchema="updateRoleSchema"
      @createdFormFieldsChange="handleCreatedFormFieldsChange"
      @createdFormFieldsSubmit="handleCreatedFormFieldsSubmit"
      @createdFormOnHidden="handleCreatedFormOnHidden"
      @updatedFormFieldsChange="handleUpdatedFormFieldsChange"
      @updatedFormFieldsSubmit="handleUpdatedFormFieldsSubmit"
      @updatedFormOnHidden="handleUpdatedFormOnHidden"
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
    />
  </div>
</template>
