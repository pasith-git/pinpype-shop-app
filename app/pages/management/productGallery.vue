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
import type ProductGallery from "~/interfaces/models/productGallery.model";
import type ProductStock from "~/interfaces/models/productStock.model";
import {
  createProductGallerySchema,
  updateProductGallerySchema,
} from "~/schemas/produdctGallery.schema";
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

const { $shopFetch, $nuxtSocket } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const dataTableFilters = useRefRef({
  name: "data_table_filters",
  limit: 10,
  filter_global: undefined as undefined | string,
  current_page: 1,
  sort_by_no: "" as any,
  sort_by_title: "" as any,
  sort_by_product_name: "" as any,
  sort_by_description: "" as any,
  sort_by_created_at: "" as any,
  sort_by_updated_at: "" as any,
});

const rowStatus = ref<RowStatus>("idle");

const dataTableRef = ref<any>(null);

const rowSelection = computed(() =>
  Object.keys(dataTableRef.value?.rowSelection || {}).map((v) => parseInt(v)),
);

function sortData(v: ProductGallery[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "title", order: sorts?.["sort_by_title"] },
    { key: "product.base_product.name", order: sorts?.["sort_by_product_name"] },
    { key: "description", order: sorts?.["sort_by_description"] },
    { key: "readable_created_at", order: sorts?.["sort_by_created_at"] },
    { key: "readable_updated_at", order: sorts?.["sort_by_updated_at"] },
  ]);
}

function mutateData(v: ProductGallery[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.value.limit
      ? index +
        1 +
        (dataTableFilters.value.value.current_page - 1) * dataTableFilters.value.value.limit
      : index + 1,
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

const data = ref<ProductGallery[]>([]);
const originalData = ref<ProductGallery[]>([]);

const selectedData = computed(() => {
  return data.value.filter((_, index) => rowSelection.value.includes(index));
});

const dataLength = ref(0);

const columnHelper = createColumnHelper<ProductGallery>();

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
  columnHelper.accessor((row) => row.title, {
    id: "title",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Title",
    footer: (props) => props.column.id,
    size: screenWidth * 0.25,
  }),
  columnHelper.accessor((row) => row.product?.base_product.name, {
    id: "product_name",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Product name",
    footer: (props) => props.column.id,
    size: screenWidth * 0.25,
  }),
  columnHelper.accessor((row) => row.description, {
    id: "description",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Description",
    footer: (props) => props.column.id,
    size: screenWidth * 0.25,
  }),
  columnHelper.accessor((row) => row.image_path, {
    id: "image_path",
    cell: (info) =>
      info.getValue()
        ? h(Image, {
            preview: true,
            width: "30px",
            height: "30px",
            src: `${apiBaseUrl}${apiPath.image.read}/product-galleries?q=${info.row.original.id}/compressed_${info.getValue()}`,
          })
        : h(Null),
    header: "Image path",
    footer: (props) => props.column.id,
    size: screenWidth * 0.25,
  }),
  columnHelper.accessor((row) => row.readable_created_at, {
    id: "created_at",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Created at",
    footer: (props) => props.column.id,
    size: screenWidth * 0.25,
  }),
  columnHelper.accessor((row) => row.readable_updated_at, {
    id: "updated_at",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Updated at",
    footer: (props) => props.column.id,
    size: screenWidth * 0.25,
  }),
]);

const { data: baseProductSelectors, refresh: refreshProductSelector } = useAsyncData(`pss`, () =>
  $shopFetch<Response<ProductStock[]>>(apiPath.productStock.main, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
    },
    onRefresh() {
      refreshProductSelector();
    },
    ignoreResponseError: true,
  }),
);

const productSelectors = computed(() => {
  return (
    baseProductSelectors.value?.data?.map((v) => ({ id: v.id, name: v.base_product.name })) || []
  );
});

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

const titleSortField = useRefRef<DynamicField>({
  id: "title",
  name: "sort_by_title",
  type: "sort",
  label: "title",
  value: "",
});

const productNameSortField = useRefRef<DynamicField>({
  id: "product_name",
  name: "sort_by_product_name",
  type: "sort",
  label: "Product name",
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
      toSafeString(v.title).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.product?.base_product?.name).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.description).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_created_at).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_updated_at).toLowerCase().includes(globalFilterValue)
    );
  });
}

function sort(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  return sortData(data, {
    sort_by_no: dt.sort_by_no,
    sort_by_title: dt.sort_by_title,
    sort_by_product_name: dt.sort_by_product_name,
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
  titleSortField.reset();
  productNameSortField.reset();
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
  titleSortField.update("value", e.value, e.name);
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

const titleField = useRefRef<DynamicField>({
  name: "title",
  type: "string",
  label: "Title",
  value: "",
  inputAttributes: {
    placeholder: "Title",
    class: "h-[40px]",
  },
});

const productField = useRefRef<DynamicField>({
  name: "product",
  type: "selector",
  label: "Product",
  value: "",
  options: [],
  inputAttributes: {
    appendToBody: true,
    placeholder: "Product",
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

const imageField = useRefRef<DynamicField>({
  name: "image",
  type: "image",
  label: "Logo image",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Logo image",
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
    titleField.update("value", e.value, e.name);
    descriptionField.update("value", e.value, e.name);
    productField.update("value", e.value, e.name);
    imageField.update("value", e.value, e.name);
    isActiveField.update("value", e.value, e.name);
  } else {
    titleField.update("isNull", e.isNull, e.name);
    descriptionField.update("isNull", e.isNull, e.name);
    productField.update("isNull", e.isNull, e.name);
    imageField.update("isNull", e.isNull, e.name);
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

    const res = await $shopFetch<Response<any>>(apiBaseUrl + apiPath.productGallery.main, {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "POST",
      body: {
        title: e.title || undefined,
        product_id: e.product?.id || undefined,
        is_active: e.is_active,
        description: e.description || undefined,
        shop_package_payment_id: route.params.pid,
      },
    });

    if (e["image"]) {
      function handleUploadProfileImageResponse(res: any) {
        if (res.errors) {
          return addToast(JSON.stringify(resUploaded.errors), "error");
        }
      }

      const formData = new FormData();
      formData.append("image", e["image"]);
      const resUploaded = await $shopFetch<Response<any>>(
        apiPath.productGallery.main + "/" + res.data.id + "/image",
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
  productField.update("options", productSelectors.value);
}

function handleResetFields() {
  titleField.reset();
  descriptionField.reset();
  imageField.reset();
  productField.reset();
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
      apiBaseUrl + apiPath.productGallery.main + "/" + idActiveUpdated.value,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "PUT",
        body: {
          title: e.title || undefined,
          product_id: e.product?.id || undefined,
          is_active: e.is_active,
          description: e.description || undefined,
          clear_description: descriptionField.value.value.isNull,
          shop_package_payment_id: route.params.pid,
        },
      },
    );

    if (imageField.value.value.isNull) {
      if (imageField.value.value.defaultValue) {
        const resDeletedImage = await $shopFetch<Response<any>>(
          apiBaseUrl + apiPath.productGallery.main + "/" + idActiveUpdated.value,
          {
            ignoreResponseError: true,
            method: "PUT",
            body: {
              clear_image_path: true,
              shop_package_payment_id: route.params.pid,
            },
          },
        );
      }
    } else {
      if (e["image"]) {
        const formData = new FormData();
        formData.append("image", e["image"]);
        const resUploaded = await $shopFetch<Response<any>>(
          apiBaseUrl + apiPath.productGallery.main + "/" + idActiveUpdated.value + "/image",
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

  const product = {
    id: data.value[e]?.product?.id,
    name: data.value[e]?.product?.base_product.name,
  };

  productField.update("options", productSelectors.value);
  productField.update("value", data.value[e]?.product?.id ? product : "");
  titleField.update("value", updatedData?.title || "");
  descriptionField.update("value", updatedData?.description || "");
  isActiveField.update("value", updatedData?.is_active ? true : false);
  imageField.update("value", updatedData?.image_path);
  imageField.update(
    "defaultValue",
    updatedData?.image_path
      ? `${apiBaseUrl}${apiPath.image.read}/product-galleries?q=${updatedData?.id}/original_${updatedData?.image_path}`
      : "",
  );
  imageField.update("canBeNull", true);
  descriptionField.update("canBeNull", true);
  productField.update("canBeNull", true);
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
      apiBaseUrl + apiPath.productGallery.main + "/" + data.value[index]?.id,
      {
        method: "PUT",
        body: {
          shop_package_payment_id: route.params.pid,
          is_deleted: true,
          clear_image_path: true,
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
    const res = await $shopFetch<Response<any>>(
      apiBaseUrl + apiPath.productGallery.main + "/multiple",
      {
        body: {
          shop_package_payment_id: route.params.pid,
          items: data.value
            .filter((_, index) => indexes.includes(index))
            .map((value) => ({
              id: value.id,
              is_deleted: true,
              clear_image_path: true,
            })),
        },
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "PUT",
      },
    );
    handleResponse(res);
  } finally {
  }
}

async function handleDeleteOneForever(index: number) {}

async function handleDeleteAllForever(indexes: number[]) {}

function handleExportXlsxTableData(inputData: any) {
  const fields = [
    "i",
    "title",
    "product.base_product.name",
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

  let excelName = `product_galleries_${isSameDate ? dayjs(firstDate, dateStr.dateTime).format("YYYYMMDD") : `${startDate}-${endDate}`}`;

  exportTableToExcelFromJson(result, excelName, [
    ["No", "Title", "Product name", "Description", "Created at", "Updated at"],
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
    const res = await $shopFetch<Response<ProductGallery[]>>(apiPath.productGallery.main, {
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
      name: "product galleries",
      url: `/management/product-galleries/${route.params.pid}`,
    },
  ]),
);

const columnCount = computed(() => {
  return sideBarStore.isLeftSideBarExpanded
    ? detectScreenSizeForDataTable(windowSize.width.value, mainColumns.value.length, 464)
    : detectScreenSizeForDataTable(windowSize.width.value, mainColumns.value.length, 502);
});
</script>

<template>
  <PreLoad>
    <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
    <template v-else>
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
            create-form-title="ເພີ່ມຂໍ້ມູນ"
            update-form-title="ອັບເດດຂໍ້ມູນ"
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
              titleSortField.value.value,
              productNameSortField.value.value,
              descriptionSortField.value.value,
              createdAtSortField.value.value,
              updatedAtSortField.value.value,
            ]"
            :numberOfRowPerPage="dataTableFilters.value.value.limit"
            :currentPage="dataTableFilters.value.value.current_page"
            v-model:isCreatedDialogOpen="isCreatedDialogOpen"
            v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
            :createdFormFields="[
              titleField.value.value,
              productField.value.value,
              descriptionField.value.value,
              imageField.value.value,
              isActiveField.value.value,
            ]"
            :updatedFormFields="[
              titleField.value.value,
              productField.value.value,
              descriptionField.value.value,
              imageField.value.value,
              isActiveField.value.value,
            ]"
            :createdFormSchema="createProductGallerySchema"
            :updatedFormSchema="updateProductGallerySchema"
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
