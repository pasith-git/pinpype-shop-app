<script setup lang="tsx">
import { fetchPaginatedData } from "#imports";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import type { DynamicField } from "@/types/field";
import { createColumnHelper, type ColumnDef } from "@tanstack/vue-table";
import _ from "lodash";
import { storeToRefs } from "pinia";
import Checkbox from "primevue/checkbox";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DataNotFound from "~/components/DataNotFound.vue";
import Null from "~/components/feature/Null.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { dateStr } from "~/constants/feature.constant";
import message from "~/constants/message.constant";
import {
  orderPaymentTypeSelectors,
  orderStatusSelectors,
  type Order,
} from "~/interfaces/models/order.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";
import type { Table } from "~/interfaces/models/table.model";
import { createOrderSchema, updateOrderSchema } from "~/schemas/order.schema";
import { useCartEditOrderStore } from "~/store/cartEditOrder";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { dynamicFilter, dynamicMultiSort } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import { Icon } from "@iconify/vue";
import OrderItemDataTable from "~/views/data-table/OrderItemDataTable.vue";

const windowSize = useWindowSize();

const route = useRoute();

const screenWidth = window.innerWidth;

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const cartStore = useCartEditOrderStore();

const cart = storeToRefs(cartStore);

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = ref(true);

let worker: Worker | null = null;

const { addToast } = useToast();

const { $shopFetch, $nuxtSocket, $config } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const dataTableFilters = useRefRef({
  name: "data_table_filters",
  limit: 10,
  filter_global: undefined as undefined | string,
  current_page: 1,
  sort_by_no: "" as any,
  sort_by_order_id: "" as any,
  sort_by_total_amount: "" as any,
  sort_by_vat_rate: "" as any,
  sort_by_status: "" as any,
  sort_by_payment_type: "" as any,
  sort_by_received_amount: "" as any,
  sort_by_created_at: "" as any,
  sort_by_updated_at: "" as any,
});

const rowStatus = ref<RowStatus>("idle");

const dataTableRef = ref<any>(null);

const rowSelection = computed(() =>
  Object.keys(dataTableRef.value?.rowSelection || {}).map((v) => parseInt(v)),
);

const productData = ref<Order[]>([]);

function sortData(v: Order[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "order_id", order: sorts?.["sort_by_order_id"] },
    { key: "readable_total_amount", order: sorts?.["sort_by_total_amount"] },
    { key: "readable_vat_rate", order: sorts?.["sort_by_vat_rate"] },
    { key: "status", order: sorts?.["sort_by_status"] },
    { key: "payment_type", order: sorts?.["sort_by_payment_type"] },
    { key: "readable_received_amount", order: sorts?.["sort_by_received_amount"] },
    { key: "readable_created_at", order: sorts?.["sort_by_created_at"] },
    { key: "readable_updated_at", order: sorts?.["sort_by_updated_at"] },
  ]);
}

function mutateData(v: Order[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.value.limit
      ? index +
        1 +
        (dataTableFilters.value.value.current_page - 1) * dataTableFilters.value.value.limit
      : index + 1,
    readable_total_amount: formatNumber(value.total_amount) + ` ${featureStore.currencySymbol}`,
    readable_received_amount:
      formatNumber(value.received_amount) + ` ${featureStore.currencySymbol}`,
    readable_vat_rate: `${value.vat_rate || 0 * 100}%`,
    readable_created_at: dayjs
      .utc(value.created_at, dateStr.mariadbDateTime)
      .tz()
      .format(dateStr.dateTime),
    readable_updated_at: dayjs
      .utc(value.updated_at, dateStr.mariadbDateTime)
      .tz()
      .format(dateStr.dateTime),
    can_delete_row: true,
  }));
}

const data = ref<Order[]>([]);
const originalData = ref<Order[]>([]);

const selectedData = computed(() => {
  return data.value.filter((_, index) => rowSelection.value.includes(index));
});

function globalFilter(data: Order[], inputValue: string) {
  return data.filter((v) => {
    return true;
  });
}

const { data: baseTableSelectors, refresh: refreshTableSelector } = useAsyncData(`t`, () =>
  $shopFetch<Response<Table[]>>(apiPath.table.getAll, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
      filter_equal_by_shop_tracking_id: route.params.sid,
    },
    onRefresh() {
      refreshTableSelector();
    },
    ignoreResponseError: true,
  }),
);

const tableSelectors = computed(() => {
  return baseTableSelectors.value?.data?.map((v) => ({ id: v.id, name: v.name })) || [];
});

const dataLength = ref(0);

const columnHelper = createColumnHelper<Order>();

const lastSelectedId = ref<string | null>("");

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

const printBillColumn = columnHelper.accessor("print_bill", {
  enableResizing: false,
  header: ({ table }: { table: any }) => "Bill",
  cell: ({ row, table }) => {
    return h(
      "button",
      {
        style: { display: "flex" },
        onClick: async (e: MouseEvent) => {
          e.stopPropagation();
          try {
            function handleResponse(res: any) {
              if (res.status === 200) {
                const contentDisposition = res.headers.get("Content-Disposition") || "";
                const match = contentDisposition.match(/filename="?(.+)"?/);
                const filename = match ? match[1] : "receipt.pdf";

                const url = URL.createObjectURL(res._data);
                const link = document.createElement("a");
                link.href = url;
                link.download = filename;
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
              } else {
                addToast(JSON.stringify(res.errors), "error");
              }
            }

            const res = await $shopFetch<Response<any>>(
              apiPath.bill.prevPrint,
              {
                onRefresh(res: any) {
                  handleResponse(res);
                },
                onFailed(res: any) {
                  addToast(JSON.stringify(res._data?.errors), "error");
                },
                method: "POST",
                body: {
                  currentTime: dayjs(row.original.created_at, dateStr.mariadbDateTime).format(
                    "MM/DD/YYYY hh:mm A",
                  ),
                  orderRef: row.original.order_id,
                  paidAmount: row.original.received_amount || 0,
                  totalItems: row.original.order_items.reduce(
                    (sum, item) => sum + item.quantity,
                    0,
                  ),
                  totalPrice: row.original.total_amount,
                  data: row.original.order_items,
                },
              },
              true,
            );

            handleResponse(res);
          } catch (e) {
            console.log(e);
          } finally {
          }
        },
      },
      [
        h(Icon, {
          icon: "teenyicons:pdf-solid",
          height: "none",
          style: { width: "24px", height: "24px" },
        }),
      ],
    );
  },

  footer: (props) => props.column.id,
});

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

const mainColumns = computed(() => [
  expandColumn,
  printBillColumn,
  selectColumn,
  columnHelper.accessor("no", {
    enableResizing: false,
    id: "no",
    cell: (info) => info.getValue(),
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.order_id, {
    id: "order_id",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Order id",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.readable_total_amount, {
    id: "total_amount",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Total amount",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.readable_vat_rate, {
    id: "vat_rate",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Vat rate",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),

  columnHelper.accessor((row) => row.status, {
    id: "status",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Status",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),

  columnHelper.accessor((row) => row.payment_type, {
    id: "payment_type",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Rayment type",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.readable_received_amount, {
    id: "received_amount",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Received amount",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.readable_created_at, {
    id: "created_at",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Created at",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.readable_updated_at, {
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
    placeholder: "Fill in a field",
    class: "h-[40px]",
  },
});

const descriptionFilter = useRefRef<DynamicField>({
  name: "filter_by_description",
  type: "string",
  label: "Description",
  value: "",
  inputAttributes: {
    placeholder: "Fill in a field",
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
    placeholder: "Fill in a field",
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
    placeholder: "Fill in a field",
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

const orderIdsortField = useRefRef<DynamicField>({
  id: "order_id",
  name: "sort_by_order_id",
  type: "sort",
  label: "Order id",
  value: "",
});

const totalAmountSortField = useRefRef<DynamicField>({
  id: "total_amount",
  name: "sort_by_total_amount",
  type: "sort",
  label: "Total amount",
  value: "",
});

const vatRateSortField = useRefRef<DynamicField>({
  id: "vat_rate",
  name: "sort_by_vat_rate",
  type: "sort",
  label: "Vat rate",
  value: "",
});

const statusSortField = useRefRef<DynamicField>({
  id: "status",
  name: "sort_by_status",
  type: "sort",
  label: "Status",
  value: "",
});

const paymentTypeSortField = useRefRef<DynamicField>({
  id: "payment_type",
  name: "sort_by_payment_type",
  type: "sort",
  label: "Payment type",
  value: "",
});

const receivedAmountSortField = useRefRef<DynamicField>({
  id: "received_amount",
  name: "sort_by_received_amount",
  type: "sort",
  label: "Received amount",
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

function dFilter(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  return dynamicFilter(data, []);
}

function filter(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  const globalFilterValue = (dt.filter_global || "").toLowerCase();
  return data.filter((v) => {
    return (
      toSafeString(v.order_id).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_total_amount).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_vat_rate).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.status).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.payment_type).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_received_amount).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_created_at).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_updated_at).toLowerCase().includes(globalFilterValue)
    );
  });
}

function sort(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  return sortData(data, {
    sort_by_no: dt.sort_by_no,
    sort_by_order_id: dt.sort_by_order_id,
    sort_by_total_amount: dt.sort_by_total_amount,
    sort_by_vat_rate: dt.sort_by_vat_rate,
    sort_by_status: dt.sort_by_status,
    sort_by_payment_type: dt.sort_by_payment_type,
    sort_by_received_amount: dt.sort_by_received_amount,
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

function handleResetSortFields() {
  noSortField.reset();
  orderIdsortField.reset();
  totalAmountSortField.reset();
  vatRateSortField.reset();
  statusSortField.reset();
  paymentTypeSortField.reset();
  receivedAmountSortField.reset();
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
  orderIdsortField.update("value", e.value, e.name);
  totalAmountSortField.update("value", e.value, e.name);
  vatRateSortField.update("value", e.value, e.name);
  statusSortField.update("value", e.value, e.name);
  paymentTypeSortField.update("value", e.value, e.name);
  receivedAmountSortField.update("value", e.value, e.name);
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

const orderIdField = useRefRef<DynamicField>({
  name: "order_id",
  type: "string",
  label: "Order id",
  value: "",
  options: [],
  disabled: true,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "Order id",
    class: "h-[40px]",
  },
});

const orderField = useRefRef<DynamicField>({
  name: "order_details",
  type: "edit-order",
  label: "Order details",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "Order details",
    class: "h-[40px]",
  },
});

const receivedAmountField = useRefRef<DynamicField>({
  name: "received_amount",
  type: "number",
  label: "Received amount",
  value: null,
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "Received amount",
    class: "h-[40px]",
  },
});

const descriptionField = useRefRef<DynamicField>({
  name: "description",
  type: "textarea",
  label: "Description",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "Description",
    class: "h-[100px]",
  },
});

const paymentTypeField = useRefRef<DynamicField>({
  name: "payment_type",
  type: "selector",
  label: "Payment type",
  value: "",
  options: orderPaymentTypeSelectors,
  inputAttributes: {
    label: "name",
    placeholder: "Payment type",
    class: "h-[40px]",
  },
});

const statusField = useRefRef<DynamicField>({
  name: "status",
  type: "selector",
  label: "Status",
  value: "",
  options: orderStatusSelectors,
  inputAttributes: {
    label: "name",
    placeholder: "Status",
    class: "h-[40px]",
  },
});

const tableField = useRefRef<DynamicField>({
  name: "table",
  type: "selector",
  label: "Table",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "Table",
    class: "h-[40px]",
  },
});

const idActiveUpdated = ref();

function handleSearchDataSubmitFieldsChange(e: any) {
  if (e.isNull === undefined) {
  } else {
  }
}

function handleFormFieldsChange(e: any) {
  if (e.isNull === undefined) {
    descriptionField.update("value", e.value, e.name);
    paymentTypeField.update("value", e.value, e.name);
    tableField.update("value", e.value, e.name);
    statusField.update("value", e.value, e.name);
    orderField.update("value", e.value, e.name);
    if (e.name === "received_amount") {
      cartStore.received_amount = e.value;
      cartStore.change = cartStore.received_amount - cartStore.totalPrice;
    }
  } else {
    descriptionField.update("isNull", e.isNull, e.name);
    paymentTypeField.update("isNull", e.isNull, e.name);
    tableField.update("isNull", e.isNull, e.name);
    statusField.update("isNull", e.isNull, e.name);
    orderField.update("isNull", e.isNull, e.name);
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
        cartStore.reset();
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    isCreating.value = true;

    const res = await $shopFetch<Response<any>>(apiPath.features.sellProducts, {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "POST",
      body: {
        shop_package_payment_id: route.params.pid,
        product_items: Object.values(cart.data.value).map((v) => {
          return {
            quantity: v.quantity,
            product_id: v.id,
            shop_tracking_id: parseInt(`${route.params.sid || 0}`) || undefined,
            product_item_extra_options: Object.values(v.data_extra_options || {}).map((pv) => ({
              product_extra_option_id: pv.id,
              quantity: pv.quantity,
            })),
          };
        }),
        order_id: e.order_id.value,
        received_amount: cart.received_amount.value || undefined,
        table_id: e.table?.id || undefined,
        status: e.status?.id || undefined,
        payment_type: e.payment_type?.id || undefined,
        description: e.description || undefined,
      },
    });

    handleResponse(res);
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {
  orderIdField.update("value", generateOrderRef("PP"));
  tableField.update("options", tableSelectors.value);
}

function handleResetFields() {
  orderIdField.reset();
  descriptionField.reset();
  paymentTypeField.reset();
  statusField.reset();
  cartStore.reset();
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
        cartStore.reset();
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isUpdating.value = true;
    const res = await $shopFetch<Response<any>>(
      apiPath.order.main + "/" + encodeURIComponent(e.order_id),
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
          received_amount: cart.received_amount.value || undefined,
          table_id: e.table?.id || undefined,
          status: e.status?.id || undefined,
          payment_type: e.payment_type?.id || undefined,
          description: e.description || undefined,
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
  cartStore.orderRef = updatedData.order_id;
  cartStore.status = "pending";
  idActiveUpdated.value = updatedData?.id || "";

  const status = updatedData.status
    ? {
        id: updatedData.status?.toUpperCase(),
        name: updatedData.status?.toUpperCase(),
      }
    : "";

  const paymentType = updatedData.payment_type
    ? {
        id: updatedData.payment_type?.toUpperCase(),
        name: updatedData.payment_type?.toUpperCase(),
      }
    : "";

  const table = updatedData.table_id
    ? {
        id: updatedData.table?.id,
        name: updatedData.table?.name,
      }
    : "";

  orderIdField.update("value", updatedData?.order_id || "");
  descriptionField.update("value", updatedData?.description || "");
  tableField.update("options", tableSelectors.value);
  tableField.update("value", table);
  statusField.update("value", status);
  paymentTypeField.update("value", paymentType);

  const order_items: { [key: string]: any } = {};
  updatedData.order_items.forEach((v) => {
    const extraOptionsRecord = v.order_item_extra_options.reduce((acc, option) => {
      acc[option.id] = {
        ...option,
        name: option.product_extra_option.name,
      };
      return acc;
    }, {});
    order_items[cartStore.getId(v.product_id, extraOptionsRecord)] = {
      id: v.product_id,
      quantity: v.quantity,
      base: v.product,
      active_price: v.price * v.quantity + cartStore.calculateExtraOptionTotal(extraOptionsRecord),
      data_extra_options: extraOptionsRecord,
    };
  });
  cartStore.data = order_items;
  if (updatedData?.received_amount) {
    cartStore.received_amount = updatedData.received_amount;
    cartStore.change = cartStore.received_amount - cartStore.totalPrice;
  }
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

    const res = await $shopFetch<Response<any>>(apiPath.order.main + "/" + data.value[index]?.id, {
      method: "PUT",
      body: {
        shop_package_payment_id: route.params.pid,
        is_deleted: true,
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
    const res = await $shopFetch<Response<any>>(apiPath.order.main + "/multiple", {
      body: {
        shop_package_payment_id: route.params.pid,
        items: data.value
          .filter((_, index) => indexes.includes(index))
          .map((value) => ({
            id: value.id,
            is_deleted: true,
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
    "i",
    "order_id",
    "readable_total_amount",
    "readable_vat_rate",
    "status",
    "payment_type",
    "readable_received_amount",
    "readable_created_at",
    "readable_updated_at",
  ];

  const result = inputData.map((v, i) => {
    const picked: Record<string, any> = { i: i + 1 };
    fields.forEach((field) => {
      picked[field] = _.get(v, field);
    });
    return picked;
  });

  const firstDate = result[0].readable_created_at;
  const isSameDate = result.every(
    (row) =>
      dayjs(firstDate, dateStr.dateTime).format("DD/MM/YYYY") ===
      dayjs(row.readable_created_at, dateStr.dateTime).format("DD/MM/YYYY"),
  );

  const sortedDates = result.sort(
    (a, b) =>
      dayjs(a["readable_created_at"], dateStr.dateTime).toDate().getTime() -
      dayjs(b["readable_created_at"], dateStr.dateTime).toDate().getTime(),
  );

  const startDate = dayjs(sortedDates[0].readable_created_at, dateStr.dateTime).format("YYYYMMDD");
  const endDate = dayjs(
    sortedDates[sortedDates.length - 1].readable_created_at,
    dateStr.dateTime,
  ).format("YYYYMMDD");

  let excelName = `orders_${isSameDate ? dayjs(firstDate, dateStr.dateTime).format("YYYYMMDD") : `${startDate}-${endDate}`}`;

  exportTableToExcelFromJson(result, excelName, [
    [
      "No",
      "Order id",
      "Total amount",
      "Vat rate",
      "Status",
      "Payment type",
      "Received amount",
      "Description",
      "Created at",
      "Updated at",
    ],
  ]);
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
    const res = await $shopFetch<Response<Order[]>>(apiPath.order.main, {
      ignoreResponseError: true,
      method: "GET",
      query: {
        filter_equal_by_shop_package_payment_id: route.params.pid,
        filter_equal_by_shop_tracking_id: route.params.sid,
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

const myShop = ref<ShopTrackingUser>();

const {
  data: myShopData,
  status: myShopDataStatus,
  refresh: myShopRefresh,
} = useAsyncData(`myShop:${dataTableFilters.value}`, () =>
  $shopFetch<Response<ShopTrackingUser[]>>(apiPath.shop.main, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
      filter_equal_by_shop_id: route.params.sid,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      myShop.value = data.response._data.data?.[0] || {};
    },
    onRefresh() {
      myShopRefresh();
    },
  }),
);

const breadcrumbList = computed(() =>
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    {
      name: `orders (${myShop.value?.shop_tracking?.name})`,
      url: `/orders/${route.params.pid}/${route.params.sid}`,
    },
    {
      name: "order management",
      url: `/management/orders/${route.params.pid}/${route.params.sid}`,
    },
  ]),
);

const columnCount = computed(() => {
  return sideBarStore.isLeftSideBarExpanded
    ? detectScreenSizeForDataTable(windowSize.width.value, mainColumns.value.length, 287)
    : detectScreenSizeForDataTable(windowSize.width.value, mainColumns.value.length, 313);
});
</script>

<template>
  <PreLoad>
    <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
    <template v-else>
      <template v-if="myShop !== undefined && Object.keys(myShop).length > 0">
        <div class="management-breadcrumb mb-4">
          <Breadcrumb :breadcrumbList />
        </div>
        <div class="flex flex-col gap-y-4 overflow-auto">
          <div>
            <DataTable
              disabledFilter
              :column-count="columnCount"
              ref="dataTableRef"
              sort-mode="attached"
              id="tsd-management"
              create-form-title="Add"
              update-form-title="Update"
              :rows="data"
              :rowStatus
              :columns="mainColumns"
              :totalCount="dataLength.toString()"
              v-model:globalSearch="dataTableFilters.value.value.filter_global"
              @globalSearchSubmit="handleGlobalSearchSubmit"
              :create-form="{
                dialog: { style: { width: '1100px' } },
              }"
              :update-form="{
                dialog: { style: { width: '1100px' } },
              }"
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
                orderIdsortField.value.value,
                totalAmountSortField.value.value,
                vatRateSortField.value.value,
                statusSortField.value.value,
                paymentTypeSortField.value.value,
                receivedAmountSortField.value.value,
                createdAtSortField.value.value,
                updatedAtSortField.value.value,
              ]"
              :numberOfRowPerPage="dataTableFilters.value.value.limit"
              :currentPage="dataTableFilters.value.value.current_page"
              v-model:isCreatedDialogOpen="isCreatedDialogOpen"
              v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
              :createdFormFields="[
                orderIdField.value.value,
                receivedAmountField.value.value,
                descriptionField.value.value,
                paymentTypeField.value.value,
                statusField.value.value,
                tableField.value.value,
                orderField.value.value,
              ]"
              :updatedFormFields="[
                orderIdField.value.value,
                receivedAmountField.value.value,
                descriptionField.value.value,
                paymentTypeField.value.value,
                statusField.value.value,
                tableField.value.value,
                orderField.value.value,
              ]"
              :createdFormSchema="createOrderSchema"
              :updatedFormSchema="updateOrderSchema"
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
              <template #childTable="{ index }">
                <OrderItemDataTable
                  :rows="data[index]?.order_items || []"
                  :rowStatus="
                    data[index]?.order_items && data[index].order_items.length > 0
                      ? 'found'
                      : 'not found'
                  "
                />
              </template>
            </DataTable>
          </div>
        </div>
      </template>
      <template v-if="myShop !== undefined && Object.keys(myShop || {}).length === 0">
        <DataNotFound />
      </template>
    </template>
  </PreLoad>
</template>
