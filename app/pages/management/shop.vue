<script setup lang="tsx">
import { fetchPaginatedData } from "#imports";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import type { DynamicField } from "@/types/field";
import { createColumnHelper, type ColumnDef } from "@tanstack/vue-table";
import _ from "lodash";
import { storeToRefs } from "pinia";
import Checkbox from "primevue/checkbox";
import Image from "primevue/image";
import Breadcrumb from "~/components/Breadcrumb.vue";
import Null from "~/components/feature/Null.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { dateStr } from "~/constants/feature.constant";
import message from "~/constants/message.constant";
import { statusSelectors } from "~/interfaces/models/other.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";
import { shopTypeSelectors } from "~/interfaces/models/shop.model";
import { createShopSchema, updateShopSchema } from "~/schemas/shop.schema";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { dynamicFilter, dynamicMultiSort } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import { Icon } from "@iconify/vue";
import Dialog from "primevue/dialog";
import { invitingUserSchema, removingUserSchema } from "~/schemas/feature.schema";
import DynamicForm from "~/components/form/DynamicForm.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import { roleSelectors } from "~/interfaces/models/user.model";
import { useClipboard } from "@vueuse/core";

const windowSize = useWindowSize();

const route = useRoute();

const screenWidth = window.innerWidth;

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = ref(true);

const { addToast } = useToast();

const { $shopFetch, $nuxtSocket } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const dataTableFilters = useRefRef({
  name: "data_table_filters",
  limit: 10,
  filter_global: undefined as undefined | string,
  current_page: 1,
  filter_by_name: "" as any,
  filter_by_description: "" as any,
  filter_by_created_at: "" as any,
  filter_by_updated_at: "" as any,
  sort_by_no: "" as any,
  sort_by_name: "" as any,
  sort_by_type: "" as any,
  sort_by_status: "" as any,
  sort_by_description: "" as any,
  sort_by_created_at: "" as any,
  sort_by_updated_at: "" as any,
});

const rowStatus = ref<RowStatus>("idle");

const dataTableRef = ref<any>(null);

const rowSelection = computed(() =>
  Object.keys(dataTableRef.value?.rowSelection || {}).map((v) => parseInt(v)),
);

function sortData(v: ShopTrackingUser[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "shop_tracking.name", order: sorts?.["sort_by_name"] },
    { key: "shop_tracking.type", order: sorts?.["sort_by_type"] },
    { key: "shop_tracking.status", order: sorts?.["sort_by_status"] },
    { key: "shop_tracking.description", order: sorts?.["filter_by_description"] },
    { key: "shop_tracking.readable_created_at", order: sorts?.["sort_by_created_at"] },
    { key: "shop_tracking.readable_updated_at", order: sorts?.["sort_by_updated_at"] },
  ]);
}

function mutateData(v: ShopTrackingUser[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.value.limit
      ? index +
        1 +
        (dataTableFilters.value.value.current_page - 1) * dataTableFilters.value.value.limit
      : index + 1,

    can_delete_row: true,
    shop_tracking: {
      ...value.shop_tracking,
      readable_created_at: dayjs
        .utc(value.shop_tracking.created_at, dateStr.mariadbDateTime)
        .tz()
        .format(dateStr.dateTime),
      readable_updated_at: dayjs
        .utc(value.shop_tracking.updated_at, dateStr.mariadbDateTime)
        .tz()
        .format(dateStr.dateTime),
    },
  }));
}

const data = ref<ShopTrackingUser[]>([]);
const originalData = ref<ShopTrackingUser[]>([]);
const dataLength = ref(0);

const selectedData = computed(() => {
  return data.value.filter((_, index) => rowSelection.value.includes(index));
});

const columnHelper = createColumnHelper<ShopTrackingUser>();

const lastSelectedId = ref<string | null>("");

const invitingUserDialogvisible = ref(false);
const removingUserDialogvisible = ref(false);

const inviteUserColumn = columnHelper.accessor("invite_user", {
  enableResizing: false,
  header: ({ table }: { table: any }) => {
    return h(Icon, {
      icon: "mdi:invite",
      height: "none",
      style: { width: "24px", height: "24px" },
    });
  },
  cell: ({ row, table }) => {
    return h(
      "button",
      {
        style: { display: "flex" },
        onClick: (e: MouseEvent) => {
          e.stopPropagation();
          activeData.value = row.original;
          invitingUserDialogvisible.value = true;
        },
      },
      [
        h(Icon, {
          icon: "mdi:invite",
          height: "none",
          style: { width: "24px", height: "24px" },
        }),
      ],
    );
  },

  footer: (props) => props.column.id,
});

const removeUserColumn = columnHelper.accessor("remove_user", {
  enableResizing: false,
  header: ({ table }: { table: any }) => {
    return h(Icon, {
      icon: "mdi:user-multiple-remove",
      height: "none",
      style: { width: "24px", height: "24px" },
    });
  },
  cell: ({ row, table }) => {
    return h(
      "button",
      {
        style: { display: "flex" },
        onClick: (e: MouseEvent) => {
          e.stopPropagation();
          activeData.value = row.original;
          removingUserDialogvisible.value = true;
        },
      },
      [
        h(Icon, {
          icon: "mdi:user-multiple-remove",
          height: "none",
          style: { width: "24px", height: "24px" },
        }),
      ],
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
  cell: ({ row, table }) => {
    return h(Checkbox, {
      id: `select-row-${row.id}`,
      binary: true,
      modelValue: row.getIsSelected(),
      readonly: true,
      onClick: (e: MouseEvent) => {
        e.stopPropagation();

        const { rows, rowsById }: any = table.getRowModel();
        const toggleSelf = () => row.toggleSelected();

        if (e.shiftKey && lastSelectedId.value) {
          const rowsToToggle = getRowRange(rows, row.id, lastSelectedId.value);
          rowsToToggle.map((v) => {
            dataTableRef.value.handleRowSelection(v.index);
          });
        } else {
          toggleSelf();
        }

        lastSelectedId.value = row.id;
      },
    });
  },

  footer: (props) => props.column.id,
});

const source = ref("Hello");

const getShopLinkColumn = columnHelper.accessor("get_shop_link", {
  enableResizing: false,
  header: ({ table }: { table: any }) => {
    return "get shop link";
  },
  cell: ({ row, table }) => {
    return h(
      "button",
      {
        class: `text-green-500`,
        style: { display: "flex", width: "full", justifyContent: "center" },
        onClick: (e: MouseEvent) => {
          e.stopPropagation();
          const text = `http://128.199.225.101:3000/preview?shop_code=${row.original.shop_tracking.shop_code}`;
          if (navigator.clipboard && window.isSecureContext) {
            return navigator.clipboard.writeText(text);
          } else {
            const textarea = document.createElement("textarea");
            textarea.value = text;
            textarea.style.position = "fixed";
            textarea.style.opacity = "0";
            document.body.appendChild(textarea);
            textarea.focus();
            textarea.select();
            document.execCommand("copy");
            document.body.removeChild(textarea);
          }
          addToast(`Shop link copied to clipboard`, "success");
        },
      },
      [
        h(Icon, {
          icon: "bx:copy",
          height: "none",
          style: { width: "24px", height: "24px" },
        }),
      ],
    );
  },

  footer: (props) => props.column.id,
});

const mainColumns = computed(() => [
  inviteUserColumn,
  removeUserColumn,
  getShopLinkColumn,
  selectColumn,
  columnHelper.accessor("no", {
    enableResizing: false,
    id: "no",
    cell: (info) => info.getValue(),
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.shop_tracking.name, {
    id: "name",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Name",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.shop_tracking.type, {
    id: "type",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Type",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.shop_tracking.status, {
    id: "status",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Status",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.shop_tracking.description, {
    id: "description",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Description",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.shop_tracking.readable_created_at, {
    id: "created_at",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Created at",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.shop_tracking.readable_updated_at, {
    id: "updated_at",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Updated at",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
]);

const nameFilter = useRefRef<DynamicField>({
  name: "filter_by_name",
  type: "string",
  label: "Name",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const descriptionFilter = useRefRef<DynamicField>({
  name: "filter_by_description",
  type: "string",
  label: "Description",
  value: "",
  inputAttributes: {
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const createdAtFilter = useRefRef<DynamicField>({
  name: "filter_by_created_at",
  type: "date",
  label: "Created at",
  value: "",
  inputAttributes: {
    showTime: true,
    selectionMode: "range",
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

const updatedAtFilter = useRefRef<DynamicField>({
  name: "filter_by_updated_at",
  type: "date",
  label: "Updated at",
  value: "",
  inputAttributes: {
    showTime: true,
    selectionMode: "range",
    placeholder: "ປ້ອນຂໍ້ມູນ",
    class: "h-[40px]",
  },
});

function handleResetFieldFilters() {
  nameFilter.reset();
  descriptionFilter.reset();
  createdAtFilter.reset();
  updatedAtFilter.reset();
}

const noSortField = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "no",
  value: "",
});

const nameSortField = useRefRef<DynamicField>({
  id: "name",
  name: "sort_by_name",
  type: "sort",
  label: "name",
  value: "",
});

const typeSortField = useRefRef<DynamicField>({
  id: "type",
  name: "sort_by_type",
  type: "sort",
  label: "type",
  value: "",
});

const statusSortField = useRefRef<DynamicField>({
  id: "status",
  name: "sort_by_status",
  type: "sort",
  label: "status",
  value: "",
});

const descriptionSortField = useRefRef<DynamicField>({
  id: "description",
  name: "sort_by_description",
  type: "sort",
  label: "description",
  value: "",
});

const createdAtSortField = useRefRef<DynamicField>({
  id: "created_at",
  name: "sort_by_created_at",
  type: "sort",
  label: "created_at",
  value: "",
});

const updatedAtSortField = useRefRef<DynamicField>({
  id: "updated_at",
  name: "sort_by_updated_at",
  type: "sort",
  label: "updated_at",
  value: "",
});

function handleResetSortFields() {
  noSortField.reset();
  typeSortField.reset();
  statusSortField.reset();
  nameSortField.reset();
  descriptionSortField.reset();
  createdAtSortField.reset();
  updatedAtSortField.reset();
}

function handleFieldFilterChange(e: any) {
  nameFilter.update("value", e.value, e.name);
  descriptionFilter.update("value", e.value, e.name);
  createdAtFilter.update("value", e.value, e.name);
  updatedAtFilter.update("value", e.value, e.name);
}

function handleGlobalSearchSubmit() {
  const filterGlobalValue = dataTableFilters.value.value?.filter_global || "";
  dataTableFilters.update("current_page", 1);
  dataTableFilters.update("filter_global", filterGlobalValue);
}

function handleFieldSortChange(e: any) {
  noSortField.update("value", e.value, e.name);
  typeSortField.update("value", e.value, e.name);
  statusSortField.update("value", e.value, e.name);
  nameSortField.update("value", e.value, e.name);
  descriptionSortField.update("value", e.value, e.name);
  createdAtSortField.update("value", e.value, e.name);
  updatedAtSortField.update("value", e.value, e.name);
  dataTableFilters.update(e.name, e.value);
}

function handleFilterSubmit(e: any) {
  Object.keys(e).forEach((k: any) => {
    dataTableFilters.update(k, e[k] || "");
  });
}

function handleSortSubmit(e: any) {
  dataTableFilters.update(e.name, e.value);
}

function handleResetFilters() {
  handleResetFieldFilters();
  handleResetSortFields();
  dataTableFilters.reset();
  handleSearchDataSubmit();
}

function handlePageSelectionChange(e: any) {
  dataTableFilters.update("current_page", 1);
  dataTableFilters.update("limit", e);
}

function handlePaginationChange(e: any) {
  dataTableFilters.update("current_page", e);
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const nameField = useRefRef<DynamicField>({
  name: "name",
  type: "string",
  label: "Name",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const typeField = useRefRef<DynamicField>({
  name: "type",
  type: "selector",
  label: "Type",
  value: "",
  options: shopTypeSelectors,
  inputAttributes: {
    placeholder: "Type",
    appendToBody: true,
    label: "name",
    class: "h-[40px]",
  },
});

const statusField = useRefRef<DynamicField>({
  name: "status",
  type: "selector",
  label: "Status",
  value: "",
  options: statusSelectors,
  inputAttributes: {
    appendToBody: true,
    label: "name",
    class: "h-[40px]",
    placeholder: "Status",
  },
});

const idActiveUpdated = ref();
const activeData = ref();

function handleSearchDataSubmitFieldsChange(e: any) {
  if (e.isNull === undefined) {
  } else {
  }
}

function handleFormFieldsChange(e: any) {
  if (e.isNull === undefined) {
    nameField.update("value", e.value, e.name);
    typeField.update("value", e.value, e.name);
    statusField.update("value", e.value, e.name);
  } else {
    nameField.update("isNull", e.isNull, e.name);
    typeField.update("isNull", e.isNull, e.name);
    typeField.update("isNull", e.isNull, e.name);
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.created, "success");
        isCreatedDialogOpen.value = false;
        dataTableFilters.update("current_page", 1);
        handleSearchDataSubmit();
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    isCreating.value = true;

    const res = await $shopFetch<Response<any>>(apiBaseUrl + apiPath.shop.create, {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "POST",
      body: {
        shop_package_payment_id: route.params.pid,
        name: safeGet(() => e.name, undefined),
        type: safeGet(() => e.type.id, undefined),
        status: safeGet(() => e.status.id, undefined),
      },
    });

    handleResponse(res);
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {}

function handleResetFields() {
  nameField.reset();
  typeField.reset();
  statusField.reset();
}

function handleFormOnHidden(e: any) {
  handleResetFields();
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.updated, "success");
        isUpdatedDialogOpen.value = false;

        handleSearchDataSubmit();
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isUpdating.value = true;
    const res = await $shopFetch<Response<any>>(
      apiBaseUrl + apiPath.shop.main + "/" + idActiveUpdated.value,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "PUT",
        body: {
          shop_package_payment_id: route.params.pid,
          name: safeGet(() => e.name, undefined),
          type: safeGet(() => e.type.id, undefined),
          status: safeGet(() => e.status.id, undefined),
        },
      },
    );

    handleResponse(res);
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  const updatedData = data.value[e];
  if (!updatedData) return;
  idActiveUpdated.value = updatedData?.id || "";
  activeData.value = updatedData;

  const status = buildField(
    updatedData.shop_tracking?.status,
    () => data.value[e]?.shop_tracking?.status,
    (v) => ({
      id: v,
      name: v,
    }),
  );

  const type = buildField(
    updatedData.shop_tracking?.type,
    () => data.value[e]?.shop_tracking?.type,
    (v) => ({
      id: v,
      name: v,
    }),
  );

  nameField.update("value", updatedData?.shop_tracking?.name || "");
  statusField.update("value", status);
  typeField.update("value", type);
}

async function handleDeleteOne(index: number) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.deleted, "success");
        dataTableFilters.update("current_page", 1);
        handleSearchDataSubmit();
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    const res = await $shopFetch<Response<any>>(
      apiBaseUrl + apiPath.shop.main + "/" + data.value[index]?.id,
      {
        method: "PUT",
        body: {
          shop_package_payment_id: route.params.pid,
          status: "inactive",
        },
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
      },
    );
    handleResponse(res);
  } finally {
  }
}

async function handleDeleteAll(indexes: number[]) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(message.deletedForever, "success");
        dataTableFilters.update("current_page", 1);
        handleSearchDataSubmit();
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    const res = await $shopFetch<Response<any>>(apiBaseUrl + apiPath.shop.main + "/multiple", {
      body: {
        shop_package_payment_id: route.params.pid,
        items: data.value
          .filter((_, index) => indexes.includes(index))
          .map((value) => ({
            id: value.id,
            status: "inactive",
          })),
      },
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "PUT",
    });
    handleResponse(res);
  } finally {
  }
}

async function handleDeleteOneForever(index: number) {}

async function handleDeleteAllForever(indexes: number[]) {}

function handleExportXlsxTableData(inputData: any) {
  const fields = [
    "shop_tracking.name",
    "shop_tracking.type",
    "shop_tracking.status",
    "shop_tracking.description",
    "shop_tracking.readable_created_at",
    "shop_tracking.readable_updated_at",
  ];

  const result = inputData.map((v, i) => {
    const picked: Record<string, any> = { i: i + 1 };
    fields.forEach((field) => {
      picked[field] = _.get(v, field);
    });
    return picked;
  });

  const firstDate = result[0]["shop_tracking.readable_created_at"];
  const isSameDate = result.every(
    (row) =>
      dayjs(firstDate, dateStr.dateTime).format("DD/MM/YYYY") ===
      dayjs(row["shop_tracking.readable_created_at"], dateStr.dateTime).format("DD/MM/YYYY"),
  );

  const sortedDates = result.sort(
    (a, b) =>
      dayjs(a["shop_tracking.readable_created_at"], dateStr.dateTime).toDate().getTime() -
      dayjs(b["shop_tracking.readable_created_at"], dateStr.dateTime).toDate().getTime(),
  );

  const startDate = dayjs(
    sortedDates[0]["shop_tracking.readable_created_at"],
    dateStr.dateTime,
  ).format("YYYYMMDD");
  const endDate = dayjs(
    sortedDates[sortedDates.length - 1]["shop_tracking.readable_created_at"],
    dateStr.dateTime,
  ).format("YYYYMMDD");

  let excelName = `shops_${isSameDate ? dayjs(firstDate, dateStr.dateTime).format("YYYYMMDD") : `${startDate}-${endDate}`}`;

  exportTableToExcelFromJson(result, excelName, [
    ["No", "Name", "Type", "Status", "Description", "Created at", "Updated at"],
  ]);
}

function dFilter(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  return dynamicFilter(data, [
    {
      name: "name",
      value: dt.filter_by_name,
      type: "string",
    },
    {
      name: "description",
      value: dt.filter_by_description,
      type: "string",
    },
    {
      name: "created_at",
      value: dt.filter_by_created_at,
      type: "date",
    },
    {
      name: "updated_at",
      value: dt.filter_by_updated_at,
      type: "date",
    },
  ]);
}

function filter(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  const globalFilterValue = (dt.filter_global || "").toLowerCase();
  return data.filter((v) => {
    return (
      toSafeString(v.shop_tracking.name).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.shop_tracking.status).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.shop_tracking.type).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.shop_tracking.description).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.shop_tracking.readable_created_at).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.shop_tracking.readable_updated_at).toLowerCase().includes(globalFilterValue)
    );
  });
}

function sort(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  return sortData(data, {
    sort_by_no: dt.sort_by_no,
    sort_by_name: dt.sort_by_name,
    sort_by_type: dt.sort_by_type,
    sort_by_status: dt.sort_by_status,
    sort_by_description: dt.sort_by_description,
    sort_by_created_at: dt.sort_by_created_at,
    sort_by_updated_at: dt.sort_by_updated_at,
  });
}

function fullOptionFilter(
  data: typeof originalData.value,
  dt: typeof dataTableFilters.value.value,
) {
  const result = dFilter(filter(data, dt), dt);
  dataLength.value = result.length;
  return sort(
    fetchPaginatedData(result, dt.current_page, dt.limit, dt.limit === 1000).data.map((v, i) => {
      return {
        ...v,
        no: i + 1 + (dt.current_page - 1) * dt.limit,
      };
    }),
    dt,
  );
}

async function handleSearchDataSubmit() {
  rowStatus.value = "loading";
  dataLength.value = 0;
  dataTableRef.value?.table?.resetRowSelection();

  function handleResponse(res: any) {
    if (res.status === 200) {
      const resData: any[] = res.data || [];
      data.value = fullOptionFilter(mutateData(resData), dataTableFilters.value.value);
      originalData.value = mutateData(resData);
      rowStatus.value = resData.length > 0 ? "found" : "not found";
    } else {
      addToast(JSON.stringify(res.errors), "error");
      rowStatus.value = "not found";
    }
  }

  try {
    const res = await $shopFetch<Response<ShopTrackingUser[]>>(apiPath.shop.main, {
      ignoreResponseError: true,
      method: "GET",
      query: {
        filter_equal_by_shop_package_payment_id: route.params.pid,
      },
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
    });
    handleResponse(res);
  } finally {
  }
}

watch(
  () => dataTableFilters.value.value,
  (dt) => {
    const result = fullOptionFilter(originalData.value, dt);
    data.value = result;
    if (rowStatus.value !== "loading") {
      rowStatus.value = data.value.length > 0 ? "found" : "not found";
    }
  },
  { deep: true },
);

onMounted(() => {
  handleSearchDataSubmit();
});

const breadcrumbList = computed(() =>
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    {
      name: "shops",
      url: `/management/shops/${route.params.pid}`,
    },
  ]),
);

const emailInvitingField = useRefRef<DynamicField>({
  name: "email",
  type: "string",
  label: "Email",
  value: "",
  suffixIcon: "ic:baseline-email",
  inputAttributes: {
    placeholder: "Email",
    class: "h-[40px]",
  },
});

const roleField = useRefRef<DynamicField>({
  name: "roles",
  type: "selector",
  label: "Roles",
  value: "",
  options: roleSelectors,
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

const isInvitingUserLoading = ref(false);

function handleInvitingUserChange(e: any) {
  if (e.isNull === undefined) {
    emailInvitingField.update("value", e.value, e.name);
  } else {
    emailInvitingField.update("isNull", e.isNull, e.name);
  }
}

async function handleInvitingUserSubmit(e: any) {
  isInvitingUserLoading.value = true;
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast(
          invitingUserDialogvisible.value
            ? `Invited to the email: ${safeGet(() => e.email, undefined)} successfully`
            : `Removed the email: ${safeGet(() => e.email, undefined)} out of the shop successfully`,
          "success",
        );
        activeData.value = undefined;
        invitingUserDialogvisible.value = false;
        removingUserDialogvisible.value = false;
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    const roleNames = (e.roles as typeof roleSelectors).map((v) => v.name).join(", ");

    const res = await $shopFetch<Response<any>>(
      apiBaseUrl + invitingUserDialogvisible.value
        ? apiPath.features.invitingUsers
        : apiPath.features.removingUsers,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "POST",
        body: {
          shop_package_payment_id: route.params.pid,
          shop_tracking_id: safeGet(() => activeData.value.shop_tracking_id, undefined),
          role_names: safeGet(() => roleNames, "none"),
          email: safeGet(() => e.email, undefined),
        },
      },
    );

    handleResponse(res);
  } finally {
    isInvitingUserLoading.value = false;
  }
}

function handleInvitingUserFormOnHidden() {
  roleField.reset();
  emailInvitingField.reset();
}

const columnCount = computed(() => {
  return sideBarStore.isLeftSideBarExpanded
    ? detectScreenSizeForDataTable(windowSize.width.value, mainColumns.value.length, 264)
    : detectScreenSizeForDataTable(windowSize.width.value, mainColumns.value.length, 287);
});
</script>

<template>
  <PreLoad>
    <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
    <template v-else>
      <Dialog
        @hide="handleInvitingUserFormOnHidden"
        v-model:visible="removingUserDialogvisible"
        modal
        :header="`Removing users out of shop\: ${safeGet(() => activeData.shop_tracking.name, '')}`"
        :style="{ width: '35rem' }"
      >
        <div class="mt-4">
          <DynamicForm
            :schema="removingUserSchema"
            @input-change="handleInvitingUserChange"
            @submit="handleInvitingUserSubmit"
            class="mt-0"
            :fieldList="[emailInvitingField.value.value]"
            :dynamicFormLayoutAttrs="{ class: `grid grid-cols-1 gap-1 md-grid-cols-1 md:gap-x-3` }"
          >
            <template #btn-submit>
              <button
                label="Submit"
                type="submit"
                class="mt-3 w-full transition-all bg-sky-600 hover:bg-sky-700 p-2 rounded text-white"
              >
                <template v-if="isInvitingUserLoading">
                  <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
                </template>
                <template v-else>Remove</template>
              </button>
            </template>
          </DynamicForm>
        </div>
      </Dialog>
      <Dialog
        @hide="handleInvitingUserFormOnHidden"
        v-model:visible="invitingUserDialogvisible"
        modal
        :header="`Inviting users to shop\: ${safeGet(() => activeData.shop_tracking.name, '')}`"
        :style="{ width: '35rem' }"
      >
        <div class="mt-4">
          <DynamicForm
            :schema="invitingUserSchema"
            @input-change="handleInvitingUserChange"
            @submit="handleInvitingUserSubmit"
            class="mt-0"
            :fieldList="[emailInvitingField.value.value, roleField.value.value]"
            :dynamicFormLayoutAttrs="{ class: `grid grid-cols-1 gap-1 md-grid-cols-1 md:gap-x-3` }"
          >
            <template #btn-submit>
              <button
                label="Submit"
                type="submit"
                class="mt-3 w-full transition-all bg-sky-600 hover:bg-sky-700 p-2 rounded text-white"
              >
                <template v-if="isInvitingUserLoading">
                  <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
                </template>
                <template v-else>Invite</template>
              </button>
            </template>
          </DynamicForm>
        </div>
      </Dialog>
      <div class="management-breadcrumb mb-4">
        <Breadcrumb :breadcrumbList />
      </div>
      <div class="flex flex-col gap-y-4 overflow-auto">
        <div>
          <DataTable
            :column-count="columnCount"
            ref="dataTableRef"
            sort-mode="attached"
            id="tsd-management"
            create-form-title="Add"
            update-form-title="Edit"
            :rows="data"
            :rowStatus
            :columns="mainColumns"
            :totalCount="dataLength.toString()"
            v-model:globalSearch="dataTableFilters.value.value.filter_global"
            @globalSearchSubmit="handleGlobalSearchSubmit"
            disabledFilter
            :fieldsFilter="[
              nameFilter.value.value,
              descriptionFilter.value.value,
              createdAtFilter.value.value,
              updatedAtFilter.value.value,
            ]"
            :filterDialog="{
              dynamicFormLayoutAttrs: {
                class: 'grid grid-cols-2 gap-y-2 md-grid-cols-2 md:gap-2',
              },
              attributes: {
                class: 'w-[40rem]',
              },
            }"
            :fieldsSort="[
              noSortField.value.value,
              typeSortField.value.value,
              statusSortField.value.value,
              nameSortField.value.value,
              descriptionSortField.value.value,
              createdAtSortField.value.value,
              updatedAtSortField.value.value,
            ]"
            :numberOfRowPerPage="dataTableFilters.value.value.limit"
            :currentPage="dataTableFilters.value.value.current_page"
            v-model:isCreatedDialogOpen="isCreatedDialogOpen"
            v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
            :createdFormFields="[
              nameField.value.value,
              typeField.value.value,
              statusField.value.value,
            ]"
            :updatedFormFields="[
              nameField.value.value,
              typeField.value.value,
              statusField.value.value,
            ]"
            :createdFormSchema="createShopSchema"
            :updatedFormSchema="updateShopSchema"
            @exportXlsxTableData="handleExportXlsxTableData(data)"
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
            :is-creating
            :is-updating
            enabled-orig-exporting
            @exportXlsxOrigTableData="handleExportXlsxTableData(originalData)"
          >
          </DataTable>
        </div>
      </div>
    </template>
  </PreLoad>
</template>
