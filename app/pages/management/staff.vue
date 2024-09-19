<script setup lang="tsx">
import DataTable from "@/components/table/DataTable.vue";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import { h } from "vue";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";
import type Response from "~/interfaces/models/response.model";
import type User from "~/interfaces/models/user.model";
import type DataTableFilter from "~/types/dataTableFilter";
import type { DynamicField } from "~/types/field";
import qs from "qs"
import _ from "lodash";

const dataTableFilters = ref<DataTableFilter>({
  filters: "",
  sorts: "",
  limit: null,
  offset: null
});

const dataTableFilterQs = computed(() => {
  return qs.stringify({
    ...dataTableFilters.value})
})

const totalCountUsers = ref("");
const { data: userData, status } = await useFetch<Response<User[]>>(
  apiBaseUrl + apiPath.user.getAll,
  {
    onResponse(context) {
      totalCountUsers.value = context.response.headers.get("X-total-length") || "";
    },
  }
);

const data = userData.value?.data || [];

const columnHelper = createColumnHelper<User>();

const userColumns = [
  columnHelper.accessor("expand", {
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
  }),
  columnHelper.accessor("select", {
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
  }),
  columnHelper.accessor("no", {
    id: "no",
    cell: (info) => h("span", {}, info.row.index + 1),
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("username", {
    id: "user",
    cell: (info) => info.getValue(),
    header: () => "User",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("email", {
    id: "text",
    cell: (info) => info.getValue(),
    header: () => "Text",
    footer: (props) => props.column.id,
  }),
];

const usernamefieldFilter = ref<DynamicField>({
  name: "username",
  type: "string",
  label: "Username",
  value: "",
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40]",
  },
});

const emailFieldFilter = ref<DynamicField>({
  name: "email",
  type: "string",
  label: "Text",
  value: "",
  inputAttributes: {
    placeholder: "Text",
    class: "h-[40]",
  },
});

const usernameFieldSort = ref<DynamicField>({
  name: "username",
  type: "sort",
  label: "username",
  value: "",
});

const emailFieldSort = ref<DynamicField>({
  name: "email",
  type: "sort",
  label: "email",
  value: "",
});

function handleFieldFilterChange(e: any) {
  switch (e.name) {
    case "username":
      {
        usernamefieldFilter.value.value = e.value;
      }
      break;
    case "email":
      {
        emailFieldFilter.value.value = e.value;
      }
      break;
  }
}

function handleFieldSortChange(e: any) {
  switch (e.name) {
    case "username":
      {
        usernameFieldSort.value.value = e.value;
      }
      break;
    case "email":
      {
        emailFieldSort.value.value = e.value;
      }
      break;
  }
}

function handleFilterSubmit(e: any){

  dataTableFilters.value.filters = e;
}

function handleSortSubmit(e: any){
  dataTableFilters.value.sorts = e;
}

</script>
<template>
  {{dataTableFilterQs}}
  {{ JSON.stringify(dataTableFilters, null, 2) }}
  <div class="staff-management h-full">
    <DataTable
      :childTables="[{accessor: 'roles', type: 'array', columns: ['name']}]"
      :rows="data"
      :columns="userColumns"
      :totalCount="totalCountUsers"
      :fieldsFilter="[usernamefieldFilter, emailFieldFilter]"
      :fieldsSort="[usernameFieldSort, emailFieldSort]"
      @fieldFilterChange="handleFieldFilterChange"
      @filterSubmit="handleFilterSubmit"
      @fieldSortChange="handleFieldSortChange"
      @sortSubmit="handleSortSubmit"
    />
  </div>
</template>
