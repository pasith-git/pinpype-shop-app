<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Menu from "@/interfaces/models/menu.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createdMenuSchema, updatedMenuSchema } from "@/schemas/menu.schema";
import type { DynamicField } from "@/types/field";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import Null from "~/components/feature/Null.vue";
import TrueOrFalse from "~/components/features/TrueOrFalse.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import type Role from "~/interfaces/models/role.model";
import { RoleSystem } from "~/interfaces/models/role.model";
import { telecomStatus, telecomType } from "~/interfaces/models/telecom.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { dynamicMultiSort, filterArrayObjectByKey } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { hasAtLeastOnePermissionOrRole } from "~/utils/permission";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import MenuParentDataTable from "~/views/data-table/MenuParentDataTable.vue";

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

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

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const {
  value: dataTableFilters,
  update: updateDataTableFilters,
  nonUndefinedValue: nonUndefinedDataTableFilters,
  reset: resetDataTableFilters,
} = useRefRef({
  name: "data_table_filters",
  limit: 10,
  filter_global: undefined as undefined | string,
  current_page: 1,
  offset: undefined as undefined | number,
});

const rowStatus = ref<RowStatus>("idle");

const totalCountMenus = ref("");

const {
  data: menuData,
  status,
  refresh: menuRefresh,
} = useAsyncData(`menus:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Menu[]>>(apiPath.menu.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      isRoleAllowed.value = true;
      const xTotalLength = context.response.headers.get("X-total-length");

      totalCountMenus.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountMenus.value) {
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
      menuRefresh();
    },
  }),
);

watch(dataTableFilters, (v) => {
  menuRefresh();
});

function sortData(v: Menu[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "title", order: sorts?.["sort_by_title"] },
    { key: "url", order: sorts?.["sort_by_url"] },
    { key: "icon", order: sorts?.["sort_by_icon"] },
    { key: "order_number", order: sorts?.["sort_by_order_number"] },
    { key: "readable_created_at", order: sorts?.["sort_by_created_at"] },
    { key: "readable_updated_at", order: sorts?.["sort_by_updated_at"] },
  ]);
}

function mutateData(v: Menu[]) {
  return v.map((value, index) => ({
    no: dataTableFilters.value.limit
      ? index + 1 + (dataTableFilters.value.current_page - 1) * dataTableFilters.value.limit
      : index + 1,
    readable_created_at: dayjs(value.created_at).format(dateStr.dateTime),
    readable_updated_at: dayjs(value.updated_at).format(dateStr.dateTime),
    can_delete_row: true,
    ...value,
  }));
}

const { data: baseMenuSelectors, refresh: menuSelectorRefresh } = useAsyncData(
  `menuSelectors`,
  () =>
    $ppFetch<Response<Menu[]>>(apiPath.menu.getAll, {
      ignoreResponseError: true,
      method: "get",
    }),
);

const menuSelectors = computed(() => {
  return baseMenuSelectors.value?.data.map((v) => ({
    id: v.id,
    name: v.title,
  }));
});

const { data: baseRoleSelectors } = useAsyncData(`roleSelectors`, () =>
  $ppFetch<Response<Role[]>>(apiPath.role.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const roleSelectors = computed(() => {
  return baseRoleSelectors.value?.data.map((v) => ({
    id: v.id,
    name: v.name,
  }));
});

const data = ref<Menu[]>([]);
const originalData = ref<Menu[]>([]);

const columnHelper = createColumnHelper<Menu>();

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
  columnHelper.accessor("title", {
    id: "title",
    cell: (info) => info.getValue(),
    header: () => "Title",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("url", {
    id: "url",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Url",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("icon", {
    id: "icon",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Icon",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("order_number", {
    id: "order_number",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Order number",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => !!row.is_active, {
    id: "is_active",
    cell: (info) => h(TrueOrFalse, { trueOrFalse: info.getValue() }),
    header: () => "is active",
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

const menuColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  menuColumns.value = [
    ...(rowStatus.value === "found" ? [expandColumn] : []),
    ...(rowStatus.value === "found" ? [selectColumn] : []),
    ...mainColumns,
  ];
});

const {
  value: titleFieldFilter,
  update: updateTitleFieldFilter,
  reset: resetTitleFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_title",
  type: "string",
  label: "Title",
  value: "",
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const {
  value: urlFieldFilter,
  update: updateUrlFieldFilter,
  reset: resetUrlFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_url",
  type: "string",
  label: "Url",
  value: "",
  inputAttributes: {
    placeholder: "Url",
    class: "h-[40px]",
  },
});

const {
  value: iconFieldFilter,
  update: updateIconFieldFilter,
  reset: resetIconFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_icon",
  type: "string",
  label: "Icon",
  value: "",
  inputAttributes: {
    placeholder: "Icon",
    class: "h-[40px]",
  },
});

const {
  value: orderNumberFieldFilter,
  update: updateOrderNumberFieldFilter,
  reset: resetOrderNumberFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_order_number",
  type: "string",
  label: "Order number",
  value: 0,
  inputAttributes: {
    placeholder: "Order number",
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
  resetTitleFieldFilter();
  resetUrlFieldFilter();
  resetIconFieldFilter();
  resetOrderNumberFieldFilter();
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
  value: titleFieldSort,
  update: updateTitleFieldSort,
  reset: resetTitleFieldSort,
} = useRefRef<DynamicField>({
  id: "title",
  name: "sort_by_title",
  type: "sort",
  label: "Title",
  value: "",
});

const {
  value: urlFieldSort,
  update: updateUrlFieldSort,
  reset: resetUrlFieldSort,
} = useRefRef<DynamicField>({
  id: "url",
  name: "sort_by_url",
  type: "sort",
  label: "Url",
  value: "",
});

const {
  value: iconFieldSort,
  update: updateIconFieldSort,
  reset: resetIconFieldSort,
} = useRefRef<DynamicField>({
  id: "icon",
  name: "sort_by_icon",
  type: "sort",
  label: "Icon",
  value: "",
});

const {
  value: orderNumberFieldSort,
  update: updateOrderNumberFieldSort,
  reset: resetOrderNumberFieldSort,
} = useRefRef<DynamicField>({
  id: "order_number",
  name: "sort_by_order_number",
  type: "sort",
  label: "Order number",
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
  () => menuData.value?.data,
  (v) => {
    data.value = sortData(mutateData(v || []), {
      sort_by_no: noSort.value.value,
      sort_by_title: titleFieldSort.value.value,
      sort_by_url: urlFieldSort.value.value,
      sort_by_icon: iconFieldSort.value.value,
      sort_by_order_number: orderNumberFieldSort.value.value,
      sort_by_created_at: createdAtFieldSort.value.value,
      sort_by_updated_at: updatedAtFieldSort.value.value,
    });
    originalData.value = mutateData(v || []);
  },
);

function handleResetFieldSorts() {
  resetNoSort();
  resetTitleFieldSort();
  resetUrlFieldSort();
  resetIconFieldSort();
  resetOrderNumberFieldSort();
  resetCreatedAtFieldSort();
  resetUpdatedAtFieldSort();
}

function handleFieldFilterChange(e: any) {
  updateTitleFieldFilter("value", e.value, e.name);
  updateUrlFieldFilter("value", e.value, e.name);
  updateIconFieldFilter("value", e.value, e.name);
  updateOrderNumberFieldFilter("value", e.value, e.name);
  updateCreatedAtBetweenFieldFilter("value", e.value, e.name);
  updateUpdatedAtBetweenFieldFilter("value", e.value, e.name);
}

function handleGlobalSearchSubmit() {
  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("current_page", 1);
  dataTableFilters.value = {
    ...dataTableFilters.value,
  };
}

function handleFieldSortChange(e: any) {
  updateNoSort("value", e.value, e.name);
  updateTitleFieldSort("value", e.value, e.name);
  updateUrlFieldSort("value", e.value, e.name);
  updateIconFieldSort("value", e.value, e.name);
  updateOrderNumberFieldSort("value", e.value, e.name);
  updateCreatedAtFieldSort("value", e.value, e.name);
  updateUpdatedAtFieldSort("value", e.value, e.name);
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

  if (e === parseInt(totalCountMenus.value)) {
    updateDataTableFilters("limit", parseInt(totalCountMenus.value));
  }

  updateDataTableFilters(
    "limit",
    e === parseInt(totalCountMenus.value) ? parseInt(totalCountMenus.value) : e,
  );
  dataTableFilters.value = {
    ...dataTableFilters.value,
  };
}

function handlePaginationChange(e: any) {
  updateDataTableFilters("current_page", e);
  updateDataTableFilters("offset", (e - 1) * (dataTableFilters.value.limit || 0));
  dataTableFilters.value = {
    ...dataTableFilters.value,
  };
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const {
  value: titleField,
  update: updateTitleField,
  reset: resetTitleField,
} = useRefRef<DynamicField>({
  name: "title",
  type: "string",
  label: "Title",
  value: "",
  inputAttributes: {
    placeholder: "Title",
    class: "h-[40px]",
  },
});

const {
  value: urlField,
  update: updateUrlField,
  reset: resetUrlField,
} = useRefRef<DynamicField>({
  name: "url",
  type: "string",
  label: "Url",
  value: "",
  inputAttributes: {
    placeholder: "Url",
    class: "h-[40px]",
  },
});

const {
  value: iconField,
  update: updateIconField,
  reset: resetIconField,
} = useRefRef<DynamicField>({
  name: "icon",
  type: "string",
  label: "Icon",
  value: "",
  inputAttributes: {
    placeholder: "Icon",
    class: "h-[40px]",
  },
});

const {
  value: orderNumberField,
  update: updateOrderNumberField,
  reset: resetOrderNumberField,
} = useRefRef<DynamicField>({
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

const {
  value: parentMenuField,
  update: updateParentMenuField,
  reset: resetParentMenuField,
} = useRefRef<DynamicField>({
  name: "parent_menu",
  type: "selector",
  label: "Parent menu",
  value: "",
  options: [],
  inputAttributes: {
    appendToBody: true,
    placeholder: "Parent menu",
    label: "name",
    class: "h-[40px]",
  },
});

const {
  value: subMenusField,
  update: updateSubMenusField,
  reset: resetSubMenusField,
} = useRefRef<DynamicField>({
  name: "sub_menus",
  type: "selector",
  label: "Sub menus",
  value: "",
  options: [],
  inputAttributes: {
    multiple: true,
    appendToBody: true,
    placeholder: "Sub menus",
    label: "title",
    class: "h-[40px]",
  },
});

const {
  value: roleField,
  update: updateRoleField,
  reset: resetRoleField,
} = useRefRef<DynamicField>({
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

const {
  value: isActiveField,
  update: updateIsActiveField,
  reset: resetIsActiveField,
} = useRefRef<DynamicField>({
  name: "is_active",
  type: "checkbox",
  label: "Is active",
  value: true,
  disableLabel: true,
  inputAttributes: {
    placeholder: "Is active",
    class: "h-[40px]",
  },
});

const {
  value: telecomProviderField,
  update: updateTelecomProviderField,
  reset: resetTelecomProviderField,
} = useRefRef<DynamicField>({
  name: "telecom_provider",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

const {
  value: telecomDateField,
  update: updateTelecomDateField,
  reset: resetTelecomDateField,
} = useRefRef<DynamicField>({
  name: "telecom_date",
  type: "date",
  label: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
  value: "",
  options: [],
  inputAttributes: {
    selectionMode: "range",
    placeholder: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
    class: "h-[35px]",
  },
});

const {
  value: telecomTypeField,
  update: updateTelecomTypeField,
  reset: resetTelecomTypeField,
} = useRefRef<DynamicField>({
  name: "telecom_type",
  type: "radio",
  label: "ເລືອກປະເພດລາຍການ",
  value: "",
  options: telecomType,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    selectionMode: "range",
    placeholder: "ເລືອກປະເພດລາຍການ",
  },
});

const {
  value: telecomStatusField,
  update: updateTelecomStatusField,
  reset: resetTelecomStatusField,
} = useRefRef<DynamicField>({
  name: "telecom_status",
  type: "radio",
  label: "ເລືອກສະຖານະລາຍການ",
  value: "",
  options: telecomStatus,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    selectionMode: "range",
    placeholder: "ເລືອກສະຖານະລາຍການ",
  },
});

const idActiveUpdated = ref();

function handleFormFieldsChange(e: any) {
  if (e.isNull === undefined) {
    updateTitleField("value", e.value, e.name);
    updateUrlField("value", e.value, e.name);
    updateIconField("value", e.value, e.name);
    updateOrderNumberField("value", e.value, e.name);
    updateTitleField("value", e.value, e.name);
    updateParentMenuField("value", e.value, e.name);
    updateSubMenusField("value", e.value, e.name);
    updateRoleField("value", e.value, e.name);
    updateIsActiveField("value", e.value, e.name);
  } else {
    updateUrlField("isNull", e.isNull, e.name);
    updateIconField("isNull", e.isNull, e.name);
    updateParentMenuField("isNull", e.isNull, e.name);
    updateSubMenusField("isNull", e.isNull, e.name);
    updateRoleField("isNull", e.isNull, e.name);
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  isCreating.value = true;
  try {
    const res = await $ppFetch<Response<any>>(apiPath.menu.createOne, {
      ignoreResponseError: true,
      method: "post",
      body: {
        title: e.title || undefined,
        url: e.url || undefined,
        icon: e.icon || undefined,
        order_number: e.order_number || undefined,
        parent_id: e.parent_menu?.id || undefined,
        role_id: e.role?.id || undefined,
        is_active: e.is_active,
      },
    });

    if (res.status === 200) {
      addToast(message.created, "success");
      isCreatedDialogOpen.value = false;
      updateDataTableFilters("offset", undefined);
      updateDataTableFilters("current_page", 1);
      dataTableFilters.value = {
        ...dataTableFilters.value,
      };
      sideBarStore.fetchSideBar();
    } else {
      addToast(JSON.stringify(res.errors), "error");
    }
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {
  updateIsActiveField("value", true);
  updateParentMenuField("options", menuSelectors.value);
  updateRoleField("options", roleSelectors.value);
}

function handleResetFields() {
  resetTitleField();
  resetIconField();
  resetUrlField();
  resetOrderNumberField();
  resetRoleField();
  resetParentMenuField();
  resetOrderNumberField();
  resetSubMenusField();
  resetIsActiveField();
}

function handleFormOnHidden(e: any) {
  handleResetFields();
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  isUpdating.value = true;
  try {
    const res = await $ppFetch<Response<any>>(
      apiPath.menu.updateOne + "/" + idActiveUpdated.value,
      {
        ignoreResponseError: true,
        method: "PUT",
        body: {
          title: e.title || undefined,
          url: e.url || undefined,
          icon: e.icon || undefined,
          order_number: e.order_number || undefined,
          role_id: e.role.id || undefined,
          parent_id: e.parent_menu?.id || undefined,
          clear_url: urlField.value.isNull || undefined,
          clear_icon: iconField.value.isNull || undefined,
          clear_parent_menu: parentMenuField.value.isNull || undefined,
          clear_role: roleField.value.isNull || undefined,
          is_active: e.is_active,
        },
      },
    );

    if (res.status === 200) {
      addToast(message.updated, "success");
      isUpdatedDialogOpen.value = false;

      dataTableFilters.value = {
        ...dataTableFilters.value,
      };
      menuSelectorRefresh();
      sideBarStore.fetchSideBar();
    } else {
      addToast(JSON.stringify(res.errors), "error");
    }
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  const parentMenu = {
    id: data.value[e]?.parent_menu?.id,
    name: data.value[e]?.parent_menu?.title,
  };
  const subMenus = filterArrayObjectByKey(
    menuSelectors.value || [],
    data.value[e]?.sub_menus || [],
    "id",
  ).map((sub_menu) => ({ id: sub_menu.id, title: sub_menu.title }));

  const roleID = (data.value[e] as any)?.role_id;

  const role = roleSelectors.value?.find((selector) => selector.id === roleID);

  idActiveUpdated.value = data.value[e]?.id || "";

  updateTitleField("value", data.value[e]?.title || "");
  updateUrlField("value", data.value[e]?.url || "");
  updateIconField("value", data.value[e]?.icon || "");
  updateOrderNumberField("value", data.value[e]?.order_number || undefined);
  updateParentMenuField("options", menuSelectors.value);
  updateParentMenuField("value", data.value[e]?.parent_menu?.id ? parentMenu : "");
  updateSubMenusField("value", subMenus.length > 0 ? subMenus : "");
  updateIsActiveField("value", !!data.value[e]?.is_active);
  updateRoleField("options", roleSelectors.value);
  updateRoleField("value", role || "");

  updateUrlField("canBeNull", true);
  updateIconField("canBeNull", true);
}

async function handleDeleteOne(index: number) {
  const res = await $ppFetch<Response<any>>(apiPath.menu.delete + "?id=" + data.value[index]?.id, {
    ignoreResponseError: true,
    method: "DELETE",
  });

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

async function handleDeleteAll(indexes: number[]) {
  const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
  const res = await $ppFetch<Response<any>>(
    apiPath.menu.delete +
      qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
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

async function handleDeleteOneForever(index: number) {}

async function handleDeleteAllForever(indexes: number[]) {}

function handleExportXlsxTableData() {
  exportTableToExcelFromJson(data.value);
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ຄົ້ນຫາລະອຽດຕາມເຄືອຂ່າຍ", url: "/telecom-uploaded-files" },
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
      <div class="flex flex-col gap-y-4 overflow-auto">
        <div class="rounded-md border border-solid border-[#d8d8d8] grid p-2">
          <div class="form w-fit">
            <DynamicForm
              @input-change="handleFormFieldsChange"
              class="mt-0"
              :fieldList="[
                telecomProviderField,
                telecomDateField,
                telecomTypeField,
                telecomStatusField,
              ]"
              :dynamicFormLayoutAttrs="{
                class: `mt-0 grid md-grid-cols-2 gap-y-4 lg-grid-cols-2 md:gap-4`,
              }"
            >
              <template #btn-submit>
                <button
                  label="Submit"
                  type="submit"
                  class="w-[120px] justify-center p-2 mt-4 flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
                >
                  <Icon
                    icon="mdi:search"
                    height="none"
                    :style="{ width: '20px', height: '20px' }"
                  />
                  <span class="ml-1">ກວດຂໍ້ມູນ</span>
                </button>
              </template>
            </DynamicForm>
          </div>
        </div>
        <div class="overflow-auto grid">
          <DataTable
            sort-mode="attached"
            id="menu-management"
            create-form-title="Create menu"
            update-form-title="Update menu"
            :rows="data"
            :rowStatus
            :columns="menuColumns"
            :totalCount="totalCountMenus"
            v-model:globalSearch="dataTableFilters.filter_global"
            @globalSearchSubmit="handleGlobalSearchSubmit"
            :fieldsFilter="[
              titleFieldFilter,
              urlFieldFilter,
              iconFieldFilter,
              orderNumberFieldFilter,
              createdAtBetweenFieldFilter,
              updatedAtBetweenFieldFilter,
            ]"
            :fieldsSort="[
              noSort,
              titleFieldSort,
              urlFieldSort,
              iconFieldSort,
              orderNumberFieldSort,
              createdAtFieldSort,
              updatedAtFieldSort,
            ]"
            :numberOfRowPerPage="dataTableFilters.limit"
            :currentPage="dataTableFilters.current_page"
            v-model:isCreatedDialogOpen="isCreatedDialogOpen"
            v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
            :createdFormFields="[
              titleField,
              urlField,
              iconField,
              orderNumberField,
              parentMenuField,
              roleField,
              isActiveField,
            ]"
            :updatedFormFields="[
              titleField,
              urlField,
              iconField,
              orderNumberField,
              parentMenuField,
              roleField,
              isActiveField,
            ]"
            :createdFormSchema="createdMenuSchema"
            :updatedFormSchema="updatedMenuSchema"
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
            @deleteAllForever="handleDeleteAllForever"
            @deleteOneForever="handleDeleteOneForever"
            @pageSelectionChange="handlePageSelectionChange"
            @paginationChange="handlePaginationChange"
            @fieldFilterChange="handleFieldFilterChange"
            @resetFilters="handleResetFilters"
            @filterSubmit="handleFilterSubmit"
            @fieldSortChange="handleFieldSortChange"
            @sortSubmit="handleSortSubmit"
            disabled-deleting-forever
            disabled-filter
            disabled-exporting
            disabled-creating
            :is-creating
            :is-updating
          >
            <template #childTable="{ index }">
              <div class="children-tables flex gap-x-2">
                <MenuParentDataTable
                  :rows="data[index]?.parent_menu?.id ? [data[index]?.parent_menu] : []"
                  :rowStatus="data[index]?.parent_menu?.id ? 'found' : 'not found'"
                />
              </div>
            </template>
          </DataTable>
        </div>
      </div>
    </template>
  </PreLoad>
</template>
