<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import { h } from "vue";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";
import type Response from "~/interfaces/models/response.model";
import type User from "~/interfaces/models/user.model";
import type DataTableFilter from "~/types/dataTableFilter";
import type { DynamicField } from "~/types/field";
import * as zod from "zod";

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const totalCountUsers = ref("");
const numberOfRowPerPage = ref(10);
const { data: userData, status } = await useFetch<Response<User[]>>(
  apiBaseUrl + apiPath.user.getAll,
  {
    query: dataTableFilters,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context) {
      totalCountUsers.value = context.response.headers.get("X-total-length") || "";
    },
  },
);

const currentPage = ref(1);

const data = computed(() => {
  const result = userData.value?.data || [];
  if (result.length > 0) {
    rowStatus.value = "found";
  } else {
    rowStatus.value = "not found";
  }
  return result;
});

const columnHelper = createColumnHelper<User>();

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
    cell: (info) => h("span", {}, info.row.index + 1),
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("username", {
    id: "user",
    cell: (info) => info.getValue(),
    header: () => "Username",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("email", {
    id: "text",
    cell: (info) => info.getValue(),
    header: () => "Email",
    footer: (props) => props.column.id,
  }),
];

const userColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  userColumns.value = [
    ...(rowStatus.value === "found" ? [expandColumn] : []),
    ...(rowStatus.value === "found" ? [selectColumn] : []),
    ...mainColumns,
  ];
});

const usernamefieldFilter = ref<DynamicField>({
  name: "filter_like_by_username",
  type: "string",
  label: "Username",
  value: "",
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40]",
  },
});

const emailFieldFilter = ref<DynamicField>({
  name: "filter_like_by_email",
  type: "string",
  label: "Text",
  value: "",
  inputAttributes: {
    placeholder: "Text",
    class: "h-[40]",
  },
});

const usernameFieldSort = ref<DynamicField>({
  name: "sort_by_username",
  type: "sort",
  label: "username",
  value: "",
});

const emailFieldSort = ref<DynamicField>({
  name: "sort_by_email",
  type: "sort",
  label: "email",
  value: "",
});

function handleFieldFilterChange(e: any) {
  switch (e.name) {
    case "filter_like_by_username":
      {
        usernamefieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_email":
      {
        emailFieldFilter.value.value = e.value;
      }
      break;
  }
}

function handleFieldSortChange(e: any) {
  switch (e.name) {
    case "sort_by_username":
      {
        usernameFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_email":
      {
        emailFieldSort.value.value = e.value;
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
  usernameFieldSort.value.value = "";
  usernamefieldFilter.value.value = "";
  emailFieldFilter.value.value = "";
  emailFieldSort.value.value = "";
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
  const offsetValue = e * dataTableFilters.value.limit;
  if (e > 1) {
    dataTableFilters.value = removeObjectKeysWithFalsyValues({
      ...dataTableFilters.value,
      offset: (dataTableFilters.value.offset = e > 1 ? offsetValue : e),
    }) as any;
  }
  currentPage.value = e;
}

const usernameCreatedField = ref<DynamicField>({
  name: "username",
  type: "string",
  label: "Username",
  value: "",
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40]",
  },
});

const emailCreatedField = ref<DynamicField>({
  name: "email",
  type: "string",
  label: "Email",
  value: "",
  inputAttributes: {
    placeholder: "Email",
    class: "h-[40]",
  },
});

const passwordCreatedField = ref<DynamicField>({
  name: "password",
  type: "password",
  label: "Password",
  value: "",
  inputAttributes: {
    placeholder: "Password",
    class: "h-[40]",
  },
});

const rePasswordCreatedField = ref<DynamicField>({
  name: "re-password",
  type: "password",
  label: "Re-password",
  value: "",
  inputAttributes: {
    placeholder: "Re-password",
    class: "h-[40]",
  },
});

const createdFormSchema = zod
  .object({
    email: zod.string().min(1).trim(),
    username: zod.string().min(1).trim(),
    password: zod.string().min(1).trim(),
    "re-password": zod.string(),
  })
  .refine((data) => data.password === data["re-password"], {
    message: "Passwords don't match",
    path: ["re-password"],
  });

const usernameUpdatedField = ref<DynamicField>({
  name: "username",
  type: "string",
  label: "Username",
  value: "",
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40]",
  },
});

const emailUpdatedField = ref<DynamicField>({
  name: "email",
  type: "string",
  label: "Email",
  value: "",
  inputAttributes: {
    placeholder: "Text",
    class: "h-[40]",
  },
});

function handleCreatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "username":
      {
        usernameCreatedField.value.value = e.value;
      }
      break;
    case "email":
      {
        emailCreatedField.value.value = e.value;
      }
      break;
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  const { data } = await useFetch(apiBaseUrl + apiPath.user.createOne, {
    method: "post",
    body: {
      username: e.username,
      email: e.email,
      password: e.password,
    },
  });

  dataTableFilters.value = {
    ...dataTableFilters.value,
  };
}

function handleCreatedFormOnHidden(e: any) {
  usernameCreatedField.value.value = "";
  emailCreatedField.value.value = "";
}

function handleUpdatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "username":
      {
        usernameUpdatedField.value.value = e.value;
      }
      break;
    case "email":
      {
        emailUpdatedField.value.value = e.value;
      }
      break;
  }
}

function handleUpdatedFormFieldsSubmit(e: any) {}

function handleUpdatedFormOnUpdatingData(e: any) {
  usernameUpdatedField.value.value = data.value[e]?.username || "";
  emailUpdatedField.value.value = data.value[e]?.email || "";
}

function handleUpdatedFormOnHidden(e: any) {}
</script>
<template>
  <div class="staff-management h-full">
    <DataTable
      :childTables="[{ accessor: 'roles', type: 'array', columns: ['name'] }]"
      :rows="data"
      :rowStatus
      :columns="userColumns"
      :totalCount="totalCountUsers"
      :fieldsFilter="[usernamefieldFilter, emailFieldFilter]"
      :fieldsSort="[usernameFieldSort, emailFieldSort]"
      :numberOfRowPerPage
      :currentPage
      :createdFormFields="[
        usernameCreatedField,
        emailCreatedField,
        passwordCreatedField,
        rePasswordCreatedField,
      ]"
      :updatedFormFields="[usernameUpdatedField, emailUpdatedField]"
      :createdFormSchema
      @createdFormFieldsChange="handleCreatedFormFieldsChange"
      @createdFormFieldsSubmit="handleCreatedFormFieldsSubmit"
      @createdFormOnHidden="handleCreatedFormOnHidden"
      @updatedFormFieldsChange="handleUpdatedFormFieldsChange"
      @updatedFormFieldsSubmit="handleUpdatedFormFieldsSubmit"
      @updatedFormOnHidden="handleUpdatedFormOnHidden"
      @updatedFormOnUpdatingData="handleUpdatedFormOnUpdatingData"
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
