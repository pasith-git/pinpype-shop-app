<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import type Group from "@/interfaces/models/group.model";
import type User from "@/interfaces/models/user.model";
import { useToast } from "@/lib/toast/useToast";
import { createdUserchema, updatedUserSchema } from "@/schemas/user.schema";
import type DataTableFilter from "@/types/dataTableFilter";
import type { DynamicField } from "@/types/field";
import type Role from "@/interfaces/models/role.model";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { filterArrayObjectByKey } from "@/utils/array";
import Null from "~/components/feature/Null.vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import TrueOrFalse from "~/components/features/TrueOrFalse.vue";
import _ from "lodash";
import Image from "primevue/image";
import { RoleSystem } from "@/interfaces/models/role.model";
import { usePreAuthStore } from "~/store/preAuth";
import { useFeatureStore } from "~/store/feature";

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const preAuthStore = usePreAuthStore();

const preAuth = storeToRefs(preAuthStore);

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
});

const isRoleAllowed = computed(() =>
  hasAtLeastOnePermissionOrRole(
    [RoleSystem.SUPERADMIN],
    preAuth.activeUser.value?.role_names || [],
  ),
);

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
});

console.log(preAuth.activeUser.value?.role_names);

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountUsers = ref("");
const numberOfRowPerPage = ref(10);

const {
  data: userData,
  status,
  refresh: userRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<User[]>>(apiPath.user.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountUsers.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountUsers.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError() {
      rowStatus.value = "not found";
    },
    onRefresh() {
      userRefresh();
    },
  }),
);

watch(dataTableFilters, () => {
  userRefresh();
});

const userBcelHrmQueryFilters = ref<DataTableFilter>({
  limit: 50,
});

const { data: userBcelHrmSelectorData, refresh: refreshUserBcelHrmSelector } = useAsyncData(
  `userBcelHrmSelectors:${userBcelHrmQueryFilters.value}`,
  () =>
    $ppFetch<Response<User[]>>(apiPath.user.bcelHrmSelector, {
      onRefresh() {
        refreshUserBcelHrmSelector();
      },
      query: userBcelHrmQueryFilters.value,
      ignoreResponseError: true,
      method: "get",
    }),
  { immediate: false },
);

const userBcelHrmSelectors = computed(
  () =>
    userBcelHrmSelectorData.value?.data?.map((value) => {
      return {
        ...value,
        fullname: `${value.username} | ${value.fullname}`,
        _fullname: value.fullname,
      };
    }) || [],
);

const { data: groupSelectors, refresh: refreshGroupSelectors } = useAsyncData(
  `groupSelectors`,
  () =>
    $ppFetch<Response<Group[]>>(apiPath.group.selector, {
      ignoreResponseError: true,
      method: "get",
    }),
  {
    immediate: false,
  },
);

const { data: roleSelectors, refresh: refreshRoleSelector } = useAsyncData(
  `roleSelectors`,
  () =>
    $ppFetch<Response<Role[]>>(apiPath.role.selector, {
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
    refreshGroupSelectors();
    refreshGroupSelectors();
    refreshUserBcelHrmSelector();
  }
});

const currentPage = ref(1);

const data = computed(() => {
  const result = (userData.value?.data || []).map((value, index) => ({
    no: dataTableFilters.value.limit
      ? (index + 1 + (currentPage.value - 1) * dataTableFilters.value.limit).toString()
      : (index + 1).toString(),
    ...(value.last_login && {
      readable_last_login: dayjs.utc(value.last_login).tz().format(dateStr.dateTime),
    }),
    readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
    readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
    ...value,
  }));
  return result;
});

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
  ...(isRoleAllowed.value
    ? [
        columnHelper.accessor("eid", {
          id: "eid",
          cell: (info) => info.getValue() || h(Null),
          header: () => "EID",
          footer: (props) => props.column.id,
        }),
      ]
    : []),
  columnHelper.accessor("username", {
    id: "username",
    cell: (info) => info.getValue(),
    header: () => "Username",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("fullname", {
    id: "fullname",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Full name",
    footer: (props) => props.column.id,
  }),
  ...(isRoleAllowed.value
    ? [
        columnHelper.accessor("email", {
          id: "email",
          cell: (info) => info.getValue() || h(Null),
          header: () => "Email",
          footer: (props) => props.column.id,
        }),
      ]
    : []),
  columnHelper.accessor((row) => row.image?.profile_image_path, {
    id: "profile_image_path",
    cell: (info) =>
      info.getValue()
        ? h(Image, {
            preview: true,
            width: "30px",
            height: "30px",
            src: `${apiBaseUrl}${apiPath.image.read}/user-profile-images?q=compressed_${info.getValue()}`,
          })
        : h(Null),
    header: () => "Profile image",
    footer: (props) => props.column.id,
  }),
  ...(isRoleAllowed.value
    ? [
        columnHelper.accessor("is_active", {
          id: "is_active",
          cell: (info) => h(TrueOrFalse, { trueOrFalse: !!info.getValue() }),
          header: () => "is active",
          footer: (props) => props.column.id,
        }),
        columnHelper.accessor("is_deleted", {
          id: "is_deleted",
          cell: (info) => h(TrueOrFalse, { trueOrFalse: !!info.getValue() }),
          header: () => "Is deleted",
          footer: (props) => props.column.id,
        }),
        columnHelper.accessor("is_superadmin", {
          id: "is_superadmin",
          cell: (info) => h(TrueOrFalse, { trueOrFalse: !!info.getValue() }),
          header: () => "Is superadmin",
          footer: (props) => props.column.id,
        }),
      ]
    : []),

  ...(isRoleAllowed.value
    ? [
        columnHelper.accessor("readable_last_login", {
          id: "readable_last_login",
          cell: (info) => info.getValue() || h(Null),
          header: () => "Last login",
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
      ]
    : []),
];

const userColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  userColumns.value = [
    ...(rowStatus.value === "found" && isRoleAllowed.value ? [expandColumn] : []),
    ...(rowStatus.value === "found" && isRoleAllowed.value ? [selectColumn] : []),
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
    class: "h-[40px]",
  },
});

const emailFieldFilter = ref<DynamicField>({
  name: "filter_like_by_email",
  type: "string",
  label: "Email",
  value: "",
  inputAttributes: {
    placeholder: "Email",
    class: "h-[40px]",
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
  usernamefieldFilter.value.value = "";
  emailFieldFilter.value.value = "";
  createdAtBetweenFieldFilter.value.value = "";
  updatedAtBetweenFieldFilter.value.value = "";

  usernameFieldSort.value.value = "";
  emailFieldSort.value.value = "";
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

  numberOfRowPerPage.value = e === "ALL" ? parseInt(totalCountUsers.value) : e;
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

const usernameCreatedField = ref<DynamicField>({
  name: "username",
  type: "string",
  label: "Username",
  value: "",
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40px]",
  },
});

const emailCreatedField = ref<DynamicField>({
  name: "email",
  type: "string",
  label: "Email",
  value: "",
  inputAttributes: {
    placeholder: "Email",
    class: "h-[40px]",
  },
});

const groupsCreatedField = ref<DynamicField>({
  name: "groups",
  type: "selector",
  label: "Groups",
  value: "",
  options: [],
  inputAttributes: {
    multiple: true,
    appendToBody: true,
    placeholder: "Groups",
    label: "name",
    class: "h-[40px]",
  },
});

const rolesCreatedField = ref<DynamicField>({
  name: "roles",
  type: "selector",
  label: "Roles",
  value: "",
  options: [],
  inputAttributes: {
    multiple: true,
    appendToBody: true,
    placeholder: "Roles",
    label: "name",
    class: "h-[40px]",
  },
});

const passwordCreatedField = ref<DynamicField>({
  name: "password",
  type: "password",
  label: "Password",
  value: "",
  inputAttributes: {
    placeholder: "Password",
    class: "h-[40px]",
  },
});

const rePasswordCreatedField = ref<DynamicField>({
  name: "re-password",
  type: "password",
  label: "Re-password",
  value: "",
  inputAttributes: {
    placeholder: "Re-password",
    class: "h-[40px]",
  },
});

const profileImageCreatedField = ref<DynamicField>({
  name: "profile-image",
  type: "image",
  label: "Profile image",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Profile image",
    class: "h-[40px]",
  },
});

const bcelHrmCreatedField = ref<DynamicField>({
  name: "bcel_hrm",
  type: "selector",
  label: "Employees",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "fullname",
    inputId: "eid",
    placeholder: "Eid",
    class: "h-[40px]",
  },
});

const isActiveCreatedField = ref<DynamicField>({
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

const isDeletedCreatedField = ref<DynamicField>({
  name: "is_deleted",
  type: "checkbox",
  label: "Is deleted",
  value: "",
  disableLabel: true,
  inputAttributes: {
    placeholder: "Is deleted",
    class: "h-[40px]",
  },
});

const isSuperadminCreatedField = ref<DynamicField>({
  name: "is_superadmin",
  type: "checkbox",
  label: "Is superadmin",
  value: "",
  disableLabel: true,
  inputAttributes: {
    placeholder: "Is superadmin",
    class: "h-[40px]",
  },
});

const idActiveUpdated = ref();

const usernameUpdatedField = ref<DynamicField>({
  name: "username",
  type: "string",
  label: "Username",
  value: "",
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40px]",
  },
});

const emailUpdatedField = ref<DynamicField>({
  name: "email",
  type: "string",
  label: "Email",
  value: "",
  canBeNull: true,
  isNull: false,
  inputAttributes: {
    placeholder: "Text",
    class: "h-[40px]",
  },
});

const groupsUpdatedField = ref<DynamicField>({
  name: "groups",
  type: "selector",
  label: "Groups",
  value: "",
  canBeNull: true,
  isNull: false,
  options: [],
  inputAttributes: {
    multiple: true,
    appendToBody: true,
    placeholder: "Groups",
    label: "name",
    class: "h-[40px]",
  },
});

const rolesUpdatedField = ref<DynamicField>({
  name: "roles",
  type: "selector",
  label: "Roles",
  value: "",
  canBeNull: true,
  isNull: false,
  options: [],
  inputAttributes: {
    multiple: true,
    appendToBody: true,
    placeholder: "Roles",
    label: "name",
    class: "h-[40px]",
  },
});

const passwordUpdatedField = ref<DynamicField>({
  name: "password",
  type: "password",
  label: "Password",
  value: "",
  inputAttributes: {
    placeholder: "Password",
    class: "h-[40px]",
  },
});

const rePasswordUpdatedField = ref<DynamicField>({
  name: "re-password",
  type: "password",
  label: "Re-password",
  value: "",
  inputAttributes: {
    placeholder: "Re-password",
    class: "h-[40px]",
  },
});

const profileImageUpdatedField = ref<DynamicField>({
  name: "profile-image",
  type: "image",
  label: "Profile image",
  value: "",
  canBeNull: true,
  isNull: false,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Profile image",
    class: "h-[40px]",
  },
});

const bcelHrmUpdatedField = ref<DynamicField>({
  name: "bcel_hrm",
  type: "selector",
  label: "Employees",
  value: "",
  canBeNull: true,
  isNull: false,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    inputId: "eid",
    label: "fullname",
    placeholder: "Eid",
    class: "h-[40px]",
  },
});

const isActiveUpdatedField = ref<DynamicField>({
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

const isDeletedUpdatedField = ref<DynamicField>({
  name: "is_deleted",
  type: "checkbox",
  label: "Is deleted",
  value: "",
  disableLabel: true,
  inputAttributes: {
    placeholder: "Is deleted",
    class: "h-[40px]",
  },
});

const isSuperadminUpdatedField = ref<DynamicField>({
  name: "is_superadmin",
  type: "checkbox",
  label: "Is superadmin",
  value: "",
  disableLabel: true,
  inputAttributes: {
    placeholder: "Is superadmin",
    class: "h-[40px]",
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
    case "groups":
      {
        groupsCreatedField.value.value = e.value;
      }
      break;
    case "roles":
      {
        rolesCreatedField.value.value = e.value;
      }
      break;
    case "profile-image":
      {
        profileImageCreatedField.value.value = e.value;
      }
      break;
    case "is_active":
      {
        isActiveCreatedField.value.value = e.value;
      }
      break;
    case "is_deleted":
      {
        isDeletedCreatedField.value.value = e.value;
      }
      break;
    case "is_superadmin":
      {
        isSuperadminCreatedField.value.value = e.value;
      }
      break;
    case "bcel_hrm":
      {
        bcelHrmCreatedField.value.value = e.value;
      }
      break;
  }
}

const refetchBcelHrmSelectors = _.debounce((value: string) => {
  userBcelHrmQueryFilters.value = {
    ...userBcelHrmQueryFilters.value,
    filter_global: value,
  };
  if (!value) {
    delete userBcelHrmQueryFilters.value.filter_global;
  }

  refreshUserBcelHrmSelector().then((_) => {
    bcelHrmCreatedField.value = {
      ...bcelHrmCreatedField.value,
      options: userBcelHrmSelectors.value,
    };

    bcelHrmUpdatedField.value = {
      ...bcelHrmUpdatedField.value,
      options: userBcelHrmSelectors.value,
    };
  });
}, 2000);

async function handleOnSearchChange(e: any) {
  refetchBcelHrmSelectors(e.value.target.value);
}

async function handleCreatedFormFieldsSubmit(e: any) {
  isCreating.value = true;
  try {
    const resCreated = await $ppFetch<Response<any>>(apiBaseUrl + apiPath.user.createOne, {
      ignoreResponseError: true,
      method: "post",
      body: {
        ...(e.username && {
          username: e.username,
        }),
        ...(e.email && {
          email: e.email,
        }),
        ...(e.password && {
          password: e.password,
        }),
        ...(e.groups && {
          group_names: e.groups.map((group: any) => group.name),
        }),
        ...(e.roles && {
          role_names: e.roles.map((role: any) => role.name),
        }),
        ...(e.is_active !== "" && {
          is_active: e.is_active,
        }),
        ...(e.is_deleted !== "" && {
          is_deleted: e.is_deleted,
        }),
        ...(e.is_superadmin !== "" && {
          is_superadmin: e.is_superadmin,
        }),
        ...(e.bcel_hrm.id && {
          eid: e.bcel_hrm.eid,
          fullname: e.bcel_hrm._fullname,
        }),
      },
    });

    if (e["profile-image"]) {
      const formData = new FormData();
      formData.append("image", e["profile-image"]);
      const resUploaded = await $ppFetch<Response<any>>(
        apiPath.image.upload + "/" + resCreated.data.id + "/user-profile-image",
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

    if (!resCreated.errors) {
      addToast(message.created, "success");
      isCreatedDialogOpen.value = false;
      const dataTableFiltersCurrent = dataTableFilters.value;
      if (currentPage.value > 1) {
        delete dataTableFiltersCurrent["offset"];
        currentPage.value = 1;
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

function handleCreatedFormOnUpdatingData() {
  groupsCreatedField.value.options = groupSelectors.value?.data || [];
  rolesCreatedField.value.options = roleSelectors.value?.data || [];
  bcelHrmCreatedField.value.options = userBcelHrmSelectors.value;
}

function handleCreatedFormOnHidden(e: any) {
  usernameCreatedField.value.value = "";
  emailCreatedField.value.value = "";
  groupsCreatedField.value.value = "";
  rolesCreatedField.value.value = "";
  groupsCreatedField.value.options = [];
  rolesCreatedField.value.options = [];
  bcelHrmCreatedField.value.options = [];
  bcelHrmCreatedField.value.isNull = false;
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
        emailUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          emailUpdatedField.value.value = e.value;
        }
      }
      break;
    case "groups":
      {
        groupsUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          groupsUpdatedField.value.value = e.value && e.value.length > 0 ? e.value : "";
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
    case "profile-image":
      {
        profileImageUpdatedField.value.isNull = e.isNull;
        if (e.isNull) {
          profileImageUpdatedField.value.value = "";
        }
        if (e.value !== undefined) {
          profileImageUpdatedField.value.value = e.value;
        }
      }
      break;
    case "is_active":
      {
        isActiveUpdatedField.value.value = e.value;
      }
      break;
    case "is_deleted":
      {
        isDeletedUpdatedField.value.value = e.value;
      }
      break;
    case "is_superadmin":
      {
        isSuperadminUpdatedField.value.value = e.value;
      }
      break;
    case "bcel_hrm":
      {
        bcelHrmUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          bcelHrmUpdatedField.value.value = e.value;
        }
        if (!e.value && bcelHrmUpdatedField.value.value) {
          userBcelHrmQueryFilters.value = {
            ...userBcelHrmQueryFilters.value,
            filter_global: "",
          };
        }
      }
      break;
  }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  isUpdating.value = true;
  try {
    const resUpdated = await $ppFetch<Response<any>>(
      apiBaseUrl + apiPath.user.updateOne + "/" + idActiveUpdated.value,
      {
        ignoreResponseError: true,
        method: "PUT",
        body: {
          ...(e.username && {
            username: e.username,
          }),
          ...(emailUpdatedField.value.isNull
            ? {
                clear_email: true,
              }
            : {
                ...(e.mail && {
                  email: e.email,
                }),
              }),
          ...(e.password && {
            password: e.password,
          }),
          ...(groupsUpdatedField.value.isNull
            ? {
                clear_groups: true,
              }
            : {
                ...(e.groups && {
                  group_names: e.groups.map((group: any) => group.name),
                }),
              }),
          ...(rolesUpdatedField.value.isNull
            ? {
                clear_roles: true,
              }
            : {
                ...(e.roles && {
                  role_names: e.roles.map((role: any) => role.name),
                }),
              }),
          ...(e.is_active !== "" && {
            is_active: e.is_active,
          }),
          ...(e.is_deleted !== "" && {
            is_deleted: e.is_deleted,
          }),
          ...(e.is_superadmin !== "" && {
            is_superadmin: e.is_superadmin,
          }),
          ...(bcelHrmUpdatedField.value.isNull
            ? {
                clear_EID: true,
                clear_fullname: true,
              }
            : {
                ...(e.bcel_hrm.id && {
                  eid: e.bcel_hrm.eid,
                  fullname: e.bcel_hrm._fullname,
                }),
              }),
        },
      },
    );

    if (e["profile-image"]) {
      const formData = new FormData();
      formData.append("image", e["profile-image"]);
      const resUploaded = await $ppFetch<Response<any>>(
        apiBaseUrl + apiPath.image.upload + "/" + idActiveUpdated.value + "/user-profile-image",
        {
          ignoreResponseError: true,
          method: "post",
          body: formData,
        },
      );
      if (resUploaded.errors) {
        return addToast(JSON.stringify(resUploaded.errors), "error");
      }
    } else {
      if (profileImageUpdatedField.value.defaultValue && profileImageUpdatedField.value.isNull) {
        const resDeletedImage = await $ppFetch<Response<any>>(
          apiBaseUrl + apiPath.image.delete + "/" + idActiveUpdated.value + "/user-profile-image",
          {
            ignoreResponseError: true,
            method: "delete",
          },
        );
        if (resDeletedImage.errors) {
          return addToast(JSON.stringify(resDeletedImage.errors), "error");
        }
      }
    }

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

function handleUpdatedFormOnUpdatingData(e: any) {
  idActiveUpdated.value = data.value[e]?.id || "";
  const userGroups = filterArrayObjectByKey(
    groupSelectors.value?.data || [],
    data.value[e]?.groups || [],
    "id",
  ).map((group) => ({ id: group.id, name: group.name }));
  const userRoles = filterArrayObjectByKey(
    roleSelectors.value?.data || [],
    data.value[e]?.roles || [],
    "id",
  ).map((role) => ({ id: role.id, name: role.name }));
  const profileImagePath = data.value[e]?.image?.profile_image_path;
  profileImageUpdatedField.value.value = profileImagePath || "";
  profileImageUpdatedField.value.defaultValue = profileImagePath
    ? `${apiBaseUrl}${apiPath.image.read}/user-profile-images?q=compressed_${profileImagePath}`
    : "";

  let bcelHrm = null;
  if (data.value[e]?.eid)
    userBcelHrmQueryFilters.value = {
      ...userBcelHrmQueryFilters.value,
      filter_global: data.value[e]?.eid || "",
    };

  refreshUserBcelHrmSelector().then((_) => {
    bcelHrmUpdatedField.value = {
      ...bcelHrmUpdatedField.value,
      options: userBcelHrmSelectors.value,
    };
    bcelHrm = userBcelHrmSelectors.value.find((selector) => selector.eid === data.value[e]?.eid);
    bcelHrmUpdatedField.value.value = bcelHrm || "";
  });

  usernameUpdatedField.value.value = data.value[e]?.username || "";
  emailUpdatedField.value.value = data.value[e]?.email || "";
  groupsUpdatedField.value.value = userGroups.length > 0 ? userGroups : "";
  rolesUpdatedField.value.value = userRoles.length > 0 ? userRoles : "";
  passwordUpdatedField.value.value = "";
  rePasswordUpdatedField.value.value = "";
  groupsUpdatedField.value.options = groupSelectors.value?.data || [];
  rolesUpdatedField.value.options = roleSelectors.value?.data || [];
  isActiveUpdatedField.value.value = !!data.value[e]?.is_active;
  isDeletedUpdatedField.value.value = !!data.value[e]?.is_deleted;
  isSuperadminUpdatedField.value.value = !!data.value[e]?.is_superadmin;
  bcelHrmUpdatedField.value.options = userBcelHrmSelectors.value || [];
}

function handleUpdatedFormOnHidden(e: any) {
  profileImageUpdatedField.value.value = "";
  profileImageUpdatedField.value.defaultValue = "";
  profileImageUpdatedField.value.isNull = false;
  usernameUpdatedField.value.value = "";
  emailUpdatedField.value.value = "";
  groupsUpdatedField.value.value = "";
  rolesUpdatedField.value.value = "";
  isActiveUpdatedField.value.value = false;
  isDeletedUpdatedField.value.value = false;
  isDeletedUpdatedField.value.value = false;

  bcelHrmUpdatedField.value.value = "";
  bcelHrmUpdatedField.value.isNull = false;
  bcelHrmUpdatedField.value.options = [];

  groupsUpdatedField.value.isNull = false;
  rolesUpdatedField.value.isNull = false;
  groupsUpdatedField.value.options = [];
  rolesUpdatedField.value.value = [];
}

async function handleDeleteOne(index: number) {
  const res = await $ppFetch<Response<any>>(
    apiBaseUrl + apiPath.user.delete + "/" + data.value[index]?.id,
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
    apiBaseUrl +
      apiPath.user.delete +
      "/permanent" +
      qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deletedForever, "success");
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
    apiBaseUrl + apiPath.user.delete + "/" + data.value[index]?.id + "/permanent",
    {
      ignoreResponseError: true,
      method: "DELETE",
    },
  );

  if (!res.errors) {
    addToast(message.deletedForever, "success");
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
    apiBaseUrl +
      apiPath.user.delete +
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
  exportTableToExcelFromJson(
    data.value.map((item) => _.omit(item, ["is_active", "is_deleted", "is_superadmin"])),
  );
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
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <DataTable
      create-form-title="Create user"
      update-form-title="Update user"
      :childTables="[
        { accessor: 'groups', title: 'groups', type: 'array', columns: ['name'] },
        { accessor: 'roles', title: 'roles', type: 'array', columns: ['name'] },
      ]"
      :rows="data"
      :rowStatus
      :columns="userColumns"
      :totalCount="totalCountUsers"
      v-model:globalSearch="globalSearch"
      @globalSearchSubmit="handleGlobalSearchSubmit"
      :fieldsFilter="[
        usernamefieldFilter,
        emailFieldFilter,
        ...(isRoleAllowed ? [createdAtBetweenFieldFilter, updatedAtBetweenFieldFilter] : []),
      ]"
      :fieldsSort="[
        usernameFieldSort,
        emailFieldSort,
        ...(isRoleAllowed ? [createdAtFieldSort, updatedAtFieldSort] : []),
      ]"
      :numberOfRowPerPage
      :currentPage
      v-model:isCreatedDialogOpen="isCreatedDialogOpen"
      v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
      :createdFormFields="[
        usernameCreatedField,
        emailCreatedField,
        groupsCreatedField,
        rolesCreatedField,
        passwordCreatedField,
        rePasswordCreatedField,
        bcelHrmCreatedField,
        isActiveCreatedField,
        isDeletedCreatedField,
        isSuperadminCreatedField,
        profileImageCreatedField,
      ]"
      :updatedFormFields="[
        usernameUpdatedField,
        emailUpdatedField,
        groupsUpdatedField,
        rolesUpdatedField,
        passwordUpdatedField,
        rePasswordUpdatedField,
        bcelHrmUpdatedField,
        isActiveUpdatedField,
        isDeletedUpdatedField,
        isSuperadminUpdatedField,
        profileImageUpdatedField,
      ]"
      :createdFormSchema="createdUserchema"
      :updatedFormSchema="updatedUserSchema"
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
      @onInput="handleOnSearchChange"
      @sortSubmit="handleSortSubmit"
      :disabledAction="!isRoleAllowed"
      :disabledCreating="!isRoleAllowed"
      :disabledUpdating="!isRoleAllowed"
      :disabledDeleting="!isRoleAllowed"
      :disabled-deleting-forever="!isRoleAllowed"
      :is-creating
      :is-updating
    />
  </PreLoad>
</template>
