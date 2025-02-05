<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import type Role from "@/interfaces/models/role.model";
import { RoleSystem } from "@/interfaces/models/role.model";
import type User from "@/interfaces/models/user.model";
import { useToast } from "@/lib/toast/useToast";
import { createdUserSchema, updatedUserSchema } from "@/schemas/user.schema";
import type { DynamicField } from "@/types/field";
import { dynamicMultiSort, filterArrayObjectByKey } from "@/utils/array";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import Null from "~/components/feature/Null.vue";
import { useRefRef } from "~/composables/useRefRef";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { generateBreadcrumb } from "~/utils/feature";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import UserRoleDataTable from "~/views/data-table/UserRoleDataTable.vue";

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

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

const isCreating = ref(false);
const isUpdating = ref(false);

const {
  value: dataTableFilters,
  nonUndefinedValue: nonUndefineDdataTableFilters,
  update: updateDataTableFilters,
  reset: resetDataTableFilters,
} = useRefRef({
  offset: undefined as undefined | number,
  name: "data-filters",
  limit: 10,
  current_page: 1,
  filter_global: undefined as undefined | string,
});

const rowStatus = ref<RowStatus>("idle");

const totalCountUsers = ref("");
const {
  data: userData,
  status,
  refresh: userRefresh,
} = useAsyncData(`data:${nonUndefineDdataTableFilters.value}`, () =>
  $ppFetch<Response<User[]>>(apiPath.user.getAll, {
    query: nonUndefineDdataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      isRoleAllowed.value = true;
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountUsers.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountUsers.value) {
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
      userRefresh();
    },
  }),
);

watch(dataTableFilters, (v) => {
  userRefresh();
});

const { data: baseRoleSelectors, refresh: refreshRoleSelector } = useAsyncData(
  `roleSelectors`,
  () =>
    $ppFetch<Response<Role[]>>(apiPath.role.getAll, {
      onRefresh() {
        refreshRoleSelector();
      },
      ignoreResponseError: true,
    }),
);

const roleSelectors = computed(() => {
  return baseRoleSelectors.value?.data?.map((r) => ({ id: r.id, name: r.name })) || [];
});

function sortData(v: any[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "fullname", order: sorts?.["sort_by_fullname"] },
    { key: "username", order: sorts?.["sort_by_username"] },
    { key: "email", order: sorts?.["sort_by_email"] },
    { key: "readable_last_login", order: sorts?.["sort_by_last_login"] },
    { key: "readable_created_at", order: sorts?.["sort_by_created_at"] },
    { key: "readable_updated_at", order: sorts?.["sort_by_updated_at"] },
  ]);
}

function mutateData(v: User[]) {
  return v.map((value, index) => ({
    no: dataTableFilters.value.limit
      ? index + 1 + (dataTableFilters.value.current_page - 1) * dataTableFilters.value.limit
      : index + 1,
    ...(value.last_login && {
      readable_last_login: dayjs(value.last_login).format(dateStr.dateTime),
    }),
    readable_created_at: dayjs(value.created_at).format(dateStr.dateTime),
    readable_updated_at: dayjs(value.updated_at).format(dateStr.dateTime),
    is_unactive: !value.is_active || !!value.is_deleted,
    can_delete_row: true,
    ...value,
  }));
}

const data = ref<User[]>([]);
const originalData = ref<User[]>([]);

const columnHelper = createColumnHelper<User>();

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
  columnHelper.accessor("username", {
    id: "username",
    cell: (info) => info.getValue(),
    header: () => "Username",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("fullname", {
    id: "fullname",
    cell: (info) => info.getValue() || h(Null),
    header: "Full name",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("email", {
    id: "email",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Email",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("user_level", {
    id: "user_level",
    cell: (info) => info.getValue() || h(Null),
    header: "User level",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("department_no", {
    id: "department_no",
    cell: (info) => info.getValue() || h(Null),
    header: "Department no",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_last_login, {
    id: "last_login",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Last login",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_created_at, {
    id: "created_at",
    cell: (info) => info.getValue(),
    header: () => "Created at",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_updated_at, {
    id: "updated_at",
    cell: (info) => info.getValue(),
    header: () => "Updated at",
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

const {
  value: fullnameFieldFilter,
  update: updateFullnameFieldFilter,
  reset: resetFullnameFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_fullname",
  type: "string",
  label: "Fullname",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Fullname",
    class: "h-[40px]",
  },
});

const {
  value: usernameFieldFilter,
  update: updateUsernameFieldFilter,
  reset: resetUsernameFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_username",
  type: "string",
  label: "Username",
  value: "",
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40px]",
  },
});

const {
  value: emailFieldFilter,
  update: updateEmailFieldFilter,
  reset: resetEmailFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_email",
  type: "string",
  label: "Email",
  value: "",
  inputAttributes: {
    placeholder: "Email",
    class: "h-[40px]",
  },
});

const {
  value: createdAtBetweenFieldFilter,
  update: updateCreatedAtBetweenFieldFilter,
  reset: resetCreatedAtBetweenFieldFilter,
} = useRefRef<DynamicField>({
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

const {
  value: updatedAtBetweenFieldFilter,
  update: updateUpdatedAtBetweenFieldFilter,
  reset: resetUpdatedAtBetweenFieldFilter,
} = useRefRef<DynamicField>({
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

function handleResetFieldFilters() {
  resetFullnameFieldFilter();
  resetUsernameFieldFilter();
  resetEmailFieldFilter();
  resetCreatedAtBetweenFieldFilter();
  resetUpdatedAtBetweenFieldFilter();
}

const {
  value: noSort,
  update: updateNoSort,
  reset: resetNoSort,
} = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "no",
  value: "",
});

const {
  value: fullnameFieldSort,
  update: updateFullnameFieldSort,
  reset: resetFullnameFieldSort,
} = useRefRef<DynamicField>({
  id: "fullname",
  name: "sort_by_fullname",
  type: "sort",
  label: "fullname",
  value: "",
});

const {
  value: usernameFieldSort,
  update: updateUsernameFieldSort,
  reset: resetUsernameFieldSort,
} = useRefRef<DynamicField>({
  id: "username",
  name: "sort_by_username",
  type: "sort",
  label: "username",
  value: "",
});

const {
  value: emailFieldSort,
  update: updateEmailFieldSort,
  reset: resetEmailFieldSort,
} = useRefRef<DynamicField>({
  id: "email",
  name: "sort_by_email",
  type: "sort",
  label: "email",
  value: "",
});

const {
  value: userLevelSort,
  update: updateUserLevelSort,
  reset: resetUserLevelSort,
} = useRefRef<DynamicField>({
  id: "user_level",
  name: "sort_by_user_level",
  type: "sort",
  label: "user_level",
  value: "",
});

const {
  value: departmentNoSort,
  update: updateDepartmentNoSort,
  reset: resetDepartmentNoSort,
} = useRefRef<DynamicField>({
  id: "department_no",
  name: "sort_by_department_no",
  type: "sort",
  label: "department_no",
  value: "",
});

const {
  value: lastLoginFieldSort,
  update: updateLastLoginFieldSort,
  reset: resetLastLoginFieldSort,
} = useRefRef<DynamicField>({
  id: "last_login",
  name: "sort_by_last_login",
  type: "sort",
  label: "last_login",
  value: "",
});

const {
  value: createdAtFieldSort,
  update: updateCreatedAtFieldSort,
  reset: resetCreatedAtFieldSort,
} = useRefRef<DynamicField>({
  id: "created_at",
  name: "sort_by_created_at",
  type: "sort",
  label: "created_at",
  value: "",
});

const {
  value: updatedAtFieldSort,
  update: updateUpdatedAtFieldSort,
  reset: resetUpdatedAtFieldSort,
} = useRefRef<DynamicField>({
  id: "updated_at",
  name: "sort_by_updated_at",
  type: "sort",
  label: "updated_at",
  value: "",
});

watch(
  () => userData.value?.data,
  (v) => {
    data.value = sortData(mutateData(v || []), {
      sort_by_no: noSort.value.value,
      sort_by_fullname: fullnameFieldSort.value.value,
      sort_by_username: usernameFieldSort.value.value,
      sort_by_email: emailFieldSort.value.value,
      sort_by_last_login: lastLoginFieldSort.value.value,
      sort_by_created_at: createdAtFieldSort.value.value,
      sort_by_updated_at: updatedAtFieldSort.value.value,
    });
    originalData.value = mutateData(v || []);
  },
);

function handleResetFieldSorts() {
  resetNoSort();
  resetFullnameFieldSort();
  resetUsernameFieldSort();
  resetEmailFieldSort();
  resetUserLevelSort();
  resetDepartmentNoSort();
  resetLastLoginFieldSort();
  resetCreatedAtFieldSort();
  resetUpdatedAtFieldSort();
}

function handleFieldFilterChange(e: any) {
  updateFullnameFieldFilter("value", e.value, e.name);
  updateUsernameFieldFilter("value", e.value, e.name);
  updateEmailFieldFilter("value", e.value, e.name);
  updateCreatedAtBetweenFieldFilter("value", e.value, e.name);
  updateUpdatedAtBetweenFieldFilter("value", e.value, e.name);
}

function handleGlobalSearchSubmit() {
  updateDataTableFilters("offset", 0);
  updateDataTableFilters("current_page", 1);
  dataTableFilters.value = {
    ...dataTableFilters.value,
  };
}

function handleFieldSortChange(e: any) {
  updateNoSort("value", e.value, e.name);
  updateFullnameFieldSort("value", e.value, e.name);
  updateUsernameFieldSort("value", e.value, e.name);
  updateEmailFieldSort("value", e.value, e.name);
  updateUserLevelSort("value", e.value, e.name);
  updateDepartmentNoSort("value", e.value, e.name);
  updateLastLoginFieldSort("value", e.value, e.name);
  updateCreatedAtFieldSort("value", e.value, e.name);
  updateUpdatedAtFieldSort("value", e.value, e.name);
}

function handleFilterSubmit(e: any) {
  const createdAtBetween =
    e.filter_date_time_between_by_created_at &&
    e.filter_date_time_between_by_created_at.length === 2
      ? [
          dayjs(e.filter_date_time_between_by_created_at[0]).second(0).format(dateStr.dbDatetime),
          dayjs(e.filter_date_time_between_by_created_at[1]).second(59).format(dateStr.dbDatetime),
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

  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("current_page", 1);

  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    ...dataTableFiltersCurrent,
  }) as any;
}

function handleSortSubmit(e: any) {
  data.value = sortData(originalData.value, e);
}

function handleResetFilters(e: any) {
  handleResetFieldFilters();
  handleResetFieldSorts();
  resetDataTableFilters();
}

function handlePageSelectionChange(e: any) {
  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("current_page", 1);

  if (e === parseInt(totalCountUsers.value)) {
    updateDataTableFilters("limit", parseInt(totalCountUsers.value));
  }

  updateDataTableFilters(
    "limit",
    e === parseInt(totalCountUsers.value) ? parseInt(totalCountUsers.value) : e,
  );
}

function handlePaginationChange(e: any) {
  updateDataTableFilters("current_page", e);
  updateDataTableFilters("offset", (e - 1) * (dataTableFilters.value.limit || 0));
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const {
  value: fullnameField,
  reset: resetFullnameField,
  update: updateFullnameField,
} = useRefRef<DynamicField>({
  name: "fullname",
  type: "string",
  label: "Fullname",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Fullname",
    class: "h-[40px]",
  },
});

const {
  value: usernameField,
  reset: resetUsernameField,
  update: updateUsernameField,
} = useRefRef<DynamicField>({
  name: "username",
  type: "string",
  label: "Username",
  value: "",
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40px]",
  },
});

const {
  value: emailField,
  reset: resetEmailField,
  update: updateEmailField,
} = useRefRef<DynamicField>({
  name: "email",
  type: "string",
  label: "Email",
  value: "",
  inputAttributes: {
    placeholder: "Email",
    class: "h-[40px]",
  },
});

const {
  value: rolesField,
  reset: resetRolesField,
  update: updateRolesField,
} = useRefRef<DynamicField>({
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

const {
  value: passwordField,
  reset: resetPasswordField,
  update: updatePasswordField,
} = useRefRef<DynamicField>({
  name: "password",
  type: "password",
  label: "Password",
  value: "",
  inputAttributes: {
    placeholder: "Password",
    class: "h-[40px]",
  },
});

const {
  value: rePasswordField,
  reset: resetRePasswordField,
  update: updateRePasswordField,
} = useRefRef<DynamicField>({
  name: "re-password",
  type: "password",
  label: "Re-password",
  value: "",
  inputAttributes: {
    placeholder: "Re-password",
    class: "h-[40px]",
  },
});

const {
  value: isActiveField,
  update: updateIsActiveField,
  reset: resetIsActiveField,
} = useRefRef<DynamicField>({
  name: "is_active",
  type: "checkbox",
  label: "Is active",
  value: "",
  disableLabel: true,
  inputAttributes: {
    placeholder: "Is active",
    class: "h-[40px]",
  },
});

const idActiveUpdated = ref();

async function handleOnSearchChange(e: any) {}

async function handleCreateFormFieldsSubmit(e: any) {
  isCreating.value = true;

  try {
    const res = await $ppFetch<Response<any>>(apiBaseUrl + apiPath.user.createOne, {
      ignoreResponseError: true,
      method: "post",
      body: {
        fullname: e.fullname || undefined,
        username: e.username || undefined,
        email: e.email || undefined,
        password: e.password || undefined,
        is_active: e.is_active || undefined,
        role_ids: e.roles.map?.((role: any) => role.id) || undefined,
      },
    });

    if (e["profile-image"]) {
      const formData = new FormData();
      formData.append("image", e["profile-image"]);
      const resUploaded = await $ppFetch<Response<any>>(
        apiPath.image.upload + "/" + res.data.id + "/user-profile-image",
        {
          ignoreResponseError: true,
          method: "post",
          body: formData,
        },
      );
      if (resUploaded.errors) {
        return addToast(JSON.stringify(resUploaded.errors), "error");
      }
    }

    if (res.status === 200) {
      addToast(message.created, "success");
      isCreatedDialogOpen.value = false;
      const dataTableFiltersCurrent = dataTableFilters.value;
      updateDataTableFilters("offset", undefined);
      updateDataTableFilters("current_page", 1);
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

function handleCreatedFormOnUpdatingData() {
  updateRolesField("options", roleSelectors.value);
}

function handleResetFields() {
  resetFullnameField();
  resetUsernameField();
  resetEmailField();
  resetPasswordField();
  resetRePasswordField();
  resetRolesField();
  resetIsActiveField();
}

function formOnHidden(e: any) {
  handleResetFields();
}

function handleFormFieldsChange(e: any) {
  if (e.isNull === undefined) {
    updateFullnameField("value", e.value, e.name);
    updateUsernameField("value", e.value, e.name);
    updateEmailField("value", e.value, e.name);
    updateRolesField("value", e.value, e.name);
    updatePasswordField("value", e.value, e.name);
    updateRePasswordField("value", e.value, e.name);
    updateIsActiveField("value", e.value, e.name);
  } else {
    updateFullnameField("isNull", e.isNull, e.name);
  }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  isUpdating.value = true;

  try {
    const res = await $ppFetch<Response<any>>(
      apiBaseUrl + apiPath.user.updateOne + "/" + idActiveUpdated.value,
      {
        ignoreResponseError: true,
        method: "PUT",
        body: {
          fullname: e.fullname || undefined,
          username: e.username || undefined,
          email: e.email || undefined,
          password: e.password || undefined,
          is_active: e.is_active,
          role_ids: e.roles?.map?.((role: any) => role.id) || undefined,
        },
      },
    );

    if (res.status === 200) {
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
  const userRoles = filterArrayObjectByKey(
    roleSelectors.value || [],
    data.value[e]?.roles || [],
    "id",
  ).map((role) => ({ id: role.id, name: role.name }));

  updateRolesField("options", roleSelectors.value);
  updateRolesField("value", userRoles.length > 0 ? userRoles : "");
  updateUsernameField("value", data.value[e]?.username || "");
  updateEmailField("value", data.value[e]?.email || "");
  updateFullnameField("value", data.value[e]?.fullname || "");
  updateIsActiveField("value", !!data.value[e]?.is_active);

  updateFullnameField("canBeNull", true);
}

async function handleDeleteOne(index: number) {
  const res = await $ppFetch<Response<any>>(
    apiBaseUrl + apiPath.user.delete + "?id=" + data.value[index]?.id,
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (res.status === 200) {
    addToast(message.deleted, "success");
    updateDataTableFilters("offset", undefined);
    updateDataTableFilters("current_page", 1);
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
    apiBaseUrl +
      apiPath.user.delete +
      "/forever" +
      qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (res.status === 200) {
    addToast(message.deletedForever, "success");
    updateDataTableFilters("offset", undefined);
    updateDataTableFilters("current_page", 1);
    dataTableFilters.value = {
      ...dataTableFilters.value,
    };
  } else {
    addToast(JSON.stringify(res.errors), "error");
  }
}

async function handleDeleteOneForever(index: number) {
  const res = await $ppFetch<Response<any>>(
    apiBaseUrl + apiPath.user.delete + "?id=" + data.value[index]?.id,
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (res.status === 200) {
    addToast(message.deletedForever, "success");
    updateDataTableFilters("offset", 0);
    updateDataTableFilters("current_page", 1);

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
    apiBaseUrl +
      apiPath.user.delete +
      qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (res.status === 200) {
    addToast(message.deleted, "success");
    updateDataTableFilters("offset", 0);
    updateDataTableFilters("current_page", 1);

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
    { name: "users", url: "/management/users" },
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
        create-form-title="Create user"
        update-form-title="Update user"
        :rows="data"
        :rowStatus
        :columns="userColumns"
        :totalCount="totalCountUsers"
        v-model:globalSearch="dataTableFilters.filter_global"
        @globalSearchSubmit="handleGlobalSearchSubmit"
        :fieldsFilter="[
          fullnameFieldFilter,
          usernameFieldFilter,
          emailFieldFilter,
          createdAtBetweenFieldFilter,
          updatedAtBetweenFieldFilter,
        ]"
        :fieldsSort="[
          noSort,
          fullnameFieldSort,
          usernameFieldSort,
          emailFieldSort,
          userLevelSort,
          departmentNoSort,
          lastLoginFieldSort,
          createdAtFieldSort,
          updatedAtFieldSort,
        ]"
        :numberOfRowPerPage="dataTableFilters.limit"
        :currentPage="dataTableFilters.current_page"
        v-model:isCreatedDialogOpen="isCreatedDialogOpen"
        v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
        :createdFormFields="[
          fullnameField,
          usernameField,
          emailField,
          passwordField,
          rePasswordField,
          rolesField,
          isActiveField,
        ]"
        :updatedFormFields="[
          fullnameField,
          usernameField,
          emailField,
          passwordField,
          rePasswordField,
          rolesField,
          isActiveField,
        ]"
        :createdFormSchema="createdUserSchema"
        :updatedFormSchema="updatedUserSchema"
        @exportXlsxTableData="handleExportXlsxTableData"
        @createdFormOnUpdatingData="handleCreatedFormOnUpdatingData"
        @createdFormFieldsChange="handleFormFieldsChange"
        @createdFormFieldsSubmit="handleCreateFormFieldsSubmit"
        @createdFormOnHidden="formOnHidden"
        @updatedFormFieldsChange="handleFormFieldsChange"
        @updatedFormFieldsSubmit="handleUpdatedFormFieldsSubmit"
        @updatedFormOnHidden="formOnHidden"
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
        @onInput="handleOnSearchChange"
        @sortSubmit="handleSortSubmit"
        :disabled-deleting-forever="true"
        :is-creating
        :is-updating
      >
        <template #childTable="{ index }">
          <UserRoleDataTable
            :rows="data[index]?.roles || []"
            :rowStatus="data[index]?.roles && data[index].roles.length > 0 ? 'found' : 'not found'"
          />
        </template>
      </DataTable>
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
