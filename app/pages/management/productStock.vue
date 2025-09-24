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
import Image from "primevue/image";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DataNotFound from "~/components/DataNotFound.vue";
import Null from "~/components/feature/Null.vue";
import TrueOrFalse from "~/components/features/TrueOrFalse.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { dateStr } from "~/constants/feature.constant";
import message from "~/constants/message.constant";
import type Product from "~/interfaces/models/product.model";
import type ProductStock from "~/interfaces/models/productStock.model";
import type ShopTracking from "~/interfaces/models/ShopTracking.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";
import type { Table } from "~/interfaces/models/table.model";
import { createProductStockSchema, updateProductStockSchema } from "~/schemas/productStock.schema";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import { dynamicFilter, dynamicMultiSort } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { exportTableToExcelFromJson } from "~/utils/xlsx";

const windowSize = useWindowSize();

const route = useRoute();

const screenWidth = window.innerWidth;

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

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
  sort_by_product_name: "" as any,
  sort_by_produt_size_name: "" as any,
  sort_by_price: "" as any,
  sort_by_quantity: "" as any,
  sort_by_description: "" as any,
  sort_by_created_at: "" as any,
  sort_by_updated_at: "" as any,
});

const rowStatus = ref<RowStatus>("idle");

const dataTableRef = ref<any>(null);

const rowSelection = computed(() =>
  Object.keys(dataTableRef.value?.rowSelection || {}).map((v) => parseInt(v)),
);

const brandData = ref<ProductStock[]>([]);

function sortData(v: ProductStock[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "base_product.name", order: sorts?.["sort_by_product_name"] },
    { key: "product_size.name", order: sorts?.["sort_by_produt_size_name"] },
    { key: "readable_price", order: sorts?.["sort_by_price"] },
    { key: "readable_quantity", order: sorts?.["sort_by_quantity"] },
    { key: "description", order: sorts?.["sort_by_description"] },
    { key: "readable_created_at", order: sorts?.["sort_by_created_at"] },
    { key: "readable_updated_at", order: sorts?.["sort_by_updated_at"] },
  ]);
}

function mutateData(v: ProductStock[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.value.limit
      ? index +
        1 +
        (dataTableFilters.value.value.current_page - 1) * dataTableFilters.value.value.limit
      : index + 1,
    readable_price: formatNumber(value.price) + " " + featureStore.currencySymbol,
    readable_quantity: value.quantity.toLocaleString(),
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

const data = ref<ProductStock[]>([]);
const originalData = ref<ProductStock[]>([]);

const selectedData = computed(() => {
  return data.value.filter((_, index) => rowSelection.value.includes(index));
});

const dataLength = ref(0);

const columnHelper = createColumnHelper<ProductStock>();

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

const mainColumns = computed(() => [
  selectColumn,
  columnHelper.accessor("no", {
    enableResizing: false,
    id: "no",
    cell: (info) => info.getValue(),
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.base_product.name, {
    id: "product_name",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Product name",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.product_size?.name, {
    id: "product_size",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Product size",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.readable_price, {
    id: "price",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Price",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.readable_quantity, {
    id: "quantity",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Quantity",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.description, {
    id: "description",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Description",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => !!row.is_active, {
    id: "is_active",
    cell: (info) => h(TrueOrFalse, { trueOrFalse: info.getValue() }),
    header: () => "Is active",
    footer: (props) => props.column.id,
    size: screenWidth * 0.15,
  }),
  columnHelper.accessor((row) => row.product_image_path, {
    id: "product_image_path",
    cell: (info) =>
      info.getValue()
        ? h(Image, {
            preview: true,
            width: "30px",
            height: "30px",
            src: `${$config.app.baseApiUri}${apiPath.image.read}/products?q=${info.row.original.id}/compressed_${info.getValue()}`,
          })
        : h(Null),
    header: "image path",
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

const { data: baseBaseProductSelectors, refresh: refreshBaseProductSelector } = useAsyncData(
  `bp`,
  () =>
    $shopFetch<Response<Product[]>>(apiPath.baseProduct.main, {
      query: {
        filter_equal_by_shop_package_payment_id: route.params.pid,
      },
      onRefresh() {
        refreshBaseProductSelector();
      },
      ignoreResponseError: true,
    }),
);

const baseProductSelectors = computed(() => {
  return baseBaseProductSelectors.value?.data?.map((v) => ({ id: v.id, name: v.name })) || [];
});

const { data: baseSizeSelectors, refresh: refreshSizeSelector } = useAsyncData(`ps`, () =>
  $shopFetch<Response<Product[]>>(apiPath.size.main, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
    },
    onRefresh() {
      refreshSizeSelector();
    },
    ignoreResponseError: true,
  }),
);

const sizeSelectors = computed(() => {
  return baseSizeSelectors.value?.data?.map((v) => ({ id: v.id, name: v.name })) || [];
});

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

const productNameSortField = useRefRef<DynamicField>({
  id: "product_name",
  name: "sort_by_product_name",
  type: "sort",
  label: "Product name",
  value: "",
});

const productSizeNameSortField = useRefRef<DynamicField>({
  id: "product_size",
  name: "sort_by_product_size_name",
  type: "sort",
  label: "Product size name",
  value: "",
});

const priceSortField = useRefRef<DynamicField>({
  id: "price",
  name: "sort_by_price",
  type: "sort",
  label: "Price",
  value: "",
});

const quantitySortField = useRefRef<DynamicField>({
  id: "quantity",
  name: "sort_by_quantity",
  type: "sort",
  label: "Quantity",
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

function dFilter(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  return dynamicFilter(data, []);
}

function filter(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  const globalFilterValue = (dt.filter_global || "").toLowerCase();
  return data.filter((v) => {
    return (
      toSafeString(v.base_product?.name).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.product_size?.name).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_price).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_quantity).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.description).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_created_at).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_updated_at).toLowerCase().includes(globalFilterValue)
    );
  });
}

function sort(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  return sortData(data, {
    sort_by_no: dt.sort_by_no,
    sort_by_product_name: dt.sort_by_product_name,
    sort_by_produt_size_name: dt.sort_by_produt_size_name,
    sort_by_price: dt.sort_by_price,
    sort_by_quantity: dt.sort_by_quantity,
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

function handleResetSortFields() {
  noSortField.reset();
  productNameSortField.reset();
  productSizeNameSortField.reset();
  priceSortField.reset();
  quantitySortField.reset();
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
  productNameSortField.update("value", e.value, e.name);
  productSizeNameSortField.update("value", e.value, e.name);
  priceSortField.update("value", e.value, e.name);
  quantitySortField.update("value", e.value, e.name);
  productNameSortField.update("value", e.value, e.name);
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
  inputAttributes: {
    placeholder: "Name",
    class: "h-[40px]",
  },
});

const priceField = useRefRef<DynamicField>({
  name: "price",
  type: "number",
  label: "Price",
  value: null,
  inputAttributes: {
    placeholder: "Price",
    class: "h-[40px]",
  },
});

const quantityField = useRefRef<DynamicField>({
  name: "quantity",
  type: "number",
  label: "Quantity",
  value: null,
  inputAttributes: {
    minFractionDigits: 0,
    placeholder: "Quantity",
    class: "h-[40px]",
  },
});

const baseProductField = useRefRef<DynamicField>({
  name: "base_product",
  type: "selector",
  label: "Base product",
  value: "",
  options: [],
  inputAttributes: {
    appendToBody: true,
    placeholder: "Base product",
    label: "name",
    class: "h-[40px]",
  },
});

const productSizeField = useRefRef<DynamicField>({
  name: "product_size",
  type: "selector",
  label: "Product size",
  value: "",
  options: [],
  inputAttributes: {
    appendToBody: true,
    placeholder: "Product size",
    label: "name",
    class: "h-[40px]",
  },
});

const descriptionField = useRefRef<DynamicField>({
  name: "description",
  type: "string",
  label: "Description",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Description",
    class: "h-[40px]",
  },
});

const isActiveField = useRefRef<DynamicField>({
  name: "is_active",
  type: "checkbox",
  label: "Is active",
  disableLabel: true,
  value: false,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Is active",
    class: "h-[40px]",
  },
});

const productImageField = useRefRef<DynamicField>({
  name: "product-image",
  type: "image",
  label: "Product image",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Product image",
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
    priceField.update("value", e.value, e.name);
    quantityField.update("value", e.value, e.name);
    baseProductField.update("value", e.value, e.name);
    productSizeField.update("value", e.value, e.name);
    descriptionField.update("value", e.value, e.name);
    productImageField.update("value", e.value, e.name);
    isActiveField.update("value", e.value, e.name);
  } else {
    priceField.update("isNull", e.isNull, e.name);
    quantityField.update("isNull", e.isNull, e.name);
    baseProductField.update("isNull", e.isNull, e.name);
    productSizeField.update("isNull", e.isNull, e.name);
    descriptionField.update("isNull", e.isNull, e.name);
    productImageField.update("isNull", e.isNull, e.name);
    isActiveField.update("isNull", e.isNull, e.name);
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

    const res = await $shopFetch<Response<any>>(apiPath.productStock.main, {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "POST",
      body: {
        shop_tracking_id: parseInt(`${route.params.sid || 0}`) || undefined,
        is_active: !!e.is_active,
        name: e.name || undefined,
        description: e.description || undefined,
        price: e.price || undefined,
        quantity: e.quantity || undefined,
        base_product_id: e.base_product?.id || undefined,
        product_size_id: e.product_size?.id || undefined,
        shop_package_payment_id: route.params.pid,
      },
    });

    if (e["logo-image"]) {
      function handleUploadProfileImageResponse(res: any) {
        if (res.errors) {
          return addToast(JSON.stringify(resUploaded.errors), "error");
        }
      }

      const formData = new FormData();
      formData.append("image", e["logo-image"]);
      const resUploaded = await $shopFetch<Response<any>>(
        apiPath.productStock.main + "/" + res.data.id + "/image",
        {
          onRefresh(res: any) {
            handleUploadProfileImageResponse(res);
          },
          onFailed(res: any) {
            addToast(JSON.stringify(res._data?.errors), "error");
          },
          method: "POST",
          body: formData,
        },
      );
      handleUploadProfileImageResponse(resUploaded);
    }

    handleResponse(res);
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {
  productSizeField.update("options", sizeSelectors.value);
  baseProductField.update("options", baseProductSelectors.value);
}

function handleResetFields() {
  nameField.reset();
  descriptionField.reset();
  productImageField.reset();
  priceField.reset();
  quantityField.reset();
  baseProductField.reset();
  productSizeField.reset();
  descriptionField.reset();
  productImageField.reset();
  isActiveField.reset();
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
      apiPath.productStock.main + "/" + idActiveUpdated.value,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "PUT",
        body: {
          name: e.name || undefined,
          description: e.description || undefined,
          price: e.price || undefined,
          quantity: e.quantity || undefined,
          base_product_id: e.base_product?.id || undefined,
          product_size_id: e.product_size?.id || undefined,
          clear_description: descriptionField.value.value.isNull,
          clear_product_size_id: productSizeField.value.value.isNull,
          shop_package_payment_id: route.params.pid,
          is_active: !!e.is_active,
        },
      },
    );

    if (productImageField.value.value.isNull) {
      if (productImageField.value.value.defaultValue) {
        const resDeletedImage = await $shopFetch<Response<any>>(
          apiPath.productStock.main + "/" + idActiveUpdated.value,
          {
            ignoreResponseError: true,
            method: "PUT",
            body: {
              clear_product_image_path: true,
              shop_package_payment_id: route.params.pid,
            },
          },
        );
      }
    } else {
      if (e["product-image"]) {
        const formData = new FormData();
        formData.append("image", e["product-image"]);
        const resUploaded = await $shopFetch<Response<any>>(
          apiPath.productStock.main + "/" + idActiveUpdated.value + "/image",
          {
            ignoreResponseError: true,
            method: "POST",
            body: formData,
          },
        );
      }
    }

    handleResponse(res);
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  const updatedData = data.value[e];
  idActiveUpdated.value = updatedData?.id || "";

  const size = {
    id: data.value[e]?.product_size?.id,
    name: data.value[e]?.product_size?.name,
  };

  const baseProduct = {
    id: data.value[e]?.base_product?.id,
    name: data.value[e]?.base_product?.name,
  };

  priceField.update("value", updatedData?.price || null);
  quantityField.update("value", updatedData?.quantity || null);
  isActiveField.update("value", updatedData?.is_active ? true : false);
  descriptionField.update("value", updatedData?.description || "");
  productImageField.update("value", updatedData?.product_image_path);
  productImageField.update(
    "defaultValue",
    updatedData?.product_image_path
      ? `${$config.app.baseApiUri}${apiPath.image.read}/products?q=${updatedData?.id}/original_${updatedData?.product_image_path}`
      : "",
  );
  productSizeField.update("options", sizeSelectors.value);
  productSizeField.update("value", data.value[e]?.product_size?.id ? size : "");
  baseProductField.update("options", baseProductSelectors.value);
  baseProductField.update("value", data.value[e]?.base_product?.id ? baseProduct : "");

  productImageField.update("canBeNull", true);
  descriptionField.update("canBeNull", true);
  productSizeField.update("canBeNull", true);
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
      apiPath.productStock.main + "/" + data.value[index]?.id,
      {
        method: "PUT",
        body: {
          shop_package_payment_id: route.params.pid,
          is_deleted: true,
          clear_logo_image_path: true,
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
    const res = await $shopFetch<Response<any>>(apiPath.productStock.main + "/multiple", {
      body: {
        shop_package_payment_id: route.params.pid,
        items: data.value
          .filter((_, index) => indexes.includes(index))
          .map((value) => ({
            id: value.id,
            is_deleted: true,
            clear_logo_image_path: true,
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
    "base_product.name",
    "product_size.name",
    "readable_price",
    "readable_quantity",
    "description",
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

  let excelName = `product_stocks_${isSameDate ? dayjs(firstDate, dateStr.dateTime).format("YYYYMMDD") : `${startDate}-${endDate}`}`;

  exportTableToExcelFromJson(result, excelName, [
    [
      "No",
      "Product name",
      "Product size name",
      "Price",
      "Quantity",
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
    const res = await $shopFetch<Response<ProductStock[]>>(apiPath.productStock.main, {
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
      name: "product stocks",
      url: `/management/product-stocks/${route.params.pid}/${route.params.sid}`,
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
                productNameSortField.value.value,
                productSizeNameSortField.value.value,
                priceSortField.value.value,
                quantitySortField.value.value,
                descriptionSortField.value.value,
                createdAtSortField.value.value,
                updatedAtSortField.value.value,
              ]"
              :numberOfRowPerPage="dataTableFilters.value.value.limit"
              :currentPage="dataTableFilters.value.value.current_page"
              v-model:isCreatedDialogOpen="isCreatedDialogOpen"
              v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
              :createdFormFields="[
                priceField.value.value,
                quantityField.value.value,
                baseProductField.value.value,
                productSizeField.value.value,
                descriptionField.value.value,
                isActiveField.value.value,
                productImageField.value.value,
              ]"
              :updatedFormFields="[
                priceField.value.value,
                quantityField.value.value,
                baseProductField.value.value,
                productSizeField.value.value,
                descriptionField.value.value,
                isActiveField.value.value,
                productImageField.value.value,
              ]"
              :createdFormSchema="createProductStockSchema"
              :updatedFormSchema="updateProductStockSchema"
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
      <template v-if="myShop !== undefined && Object.keys(myShop || {}).length === 0">
        <DataNotFound />
      </template>
    </template>
  </PreLoad>
</template>
