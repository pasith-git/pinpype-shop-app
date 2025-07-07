<script setup lang="tsx">
import Null from "@/components/feature/Null.vue";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import type Guide from "@/interfaces/models/guide.model";
import { RoleSystem } from "@/interfaces/models/role.model";
import { useToast } from "@/lib/toast/useToast";
import { createdGuideSchema, updatedGuideSchema } from "@/schemas/guide.schema";
import type { DynamicField } from "@/types/field";
import { dynamicMultiSort } from "@/utils/array";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import Image from "primevue/image";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { generateBreadcrumb } from "~/utils/feature";
import { hasAtLeastOnePermissionOrRole } from "~/utils/permission";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import NoPermissionAllowed from "../../components/NoPermissionAllowed.vue";
import { storeToRefs } from "pinia";

const screenWidth = window.innerWidth;

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const isGuideAllowed = ref(false);

watch(
  preAuth.activeUser,
  (v) => {
    isGuideAllowed.value = hasAtLeastOnePermissionOrRole(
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

const totalCountGuides = ref("");
const numberOfRowPerPage = ref(10);
const {
  data: roleData,
  status,
  refresh: roleRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Guide[]>>(apiPath.guide.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      isGuideAllowed.value = true;
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountGuides.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountGuides.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError(context: any) {
      if (context.response.status === 403) {
        isGuideAllowed.value = false;
      }
      rowStatus.value = "not found";
    },
    onRefresh() {
      roleRefresh();
    },
  }),
);

watch(dataTableFilters, () => {
  roleRefresh();
});

function sortData(v: any[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "name", order: sorts?.["sort_by_title"] },
    { key: "description", order: sorts?.["sort_by_description"] },
    { key: "readable_created_at", order: sorts?.["sort_by_created_at"] },
    { key: "readable_updated_at", order: sorts?.["sort_by_updated_at"] },
  ]);
}

function mutateData(v: any[]) {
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

const { data: baseGuideSelectors, refresh: guideSelectorRefresh } = useAsyncData(
  `guideSelectors`,
  () =>
    $ppFetch<Response<Guide[]>>(apiPath.guide.getAll, {
      ignoreResponseError: true,
      method: "get",
    }),
);

const guideSelectors = computed(() => {
  return baseGuideSelectors.value?.data.map((v) => ({
    id: v.id,
    name: v.title,
  }));
});

const data = ref<Guide[]>([]);
const originalData = ref<Guide[]>([]);

const columnHelper = createColumnHelper<Guide>();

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
    header: () => "ລຳດັບ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("title", {
    id: "title",
    cell: (info) => info.getValue(),
    header: "ຊື່",
    footer: (props) => props.column.id,
    size: screenWidth * 0.13,
  }),
  columnHelper.accessor("description", {
    id: "description",
    cell: (info) => info.getValue() || h(Null),
    header: "ລາຍລະອຽດ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.13,
  }),
  columnHelper.accessor((row) => row.image_path, {
    id: "image_path",
    cell: (info) =>
      info.getValue()
        ? h(Image, {
            preview: true,
            width: "30px",
            height: "30px",
            src: `${apiBaseUrl}${apiPath.image.read}?q=guides/compressed_${info.getValue()}`,
          })
        : h(Null),
    header: "ຮູບພາບ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("order_number", {
    id: "order_number",
    cell: (info) => info.getValue() || h(Null),
    header: () => "ລຳດັບການສະແດງ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_created_at, {
    id: "created_at",
    cell: (info) => info.getValue(),
    header: "ສ້າງເມື່ອ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.13,
  }),
  columnHelper.accessor((row) => row.readable_updated_at, {
    id: "updated_at",
    cell: (info) => info.getValue(),
    header: "ແກ້ໄຂເມື່ອ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.13,
  }),
];

const guideColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  guideColumns.value = [...(rowStatus.value === "found" ? [selectColumn] : []), ...mainColumns];
});

const {
  value: nameFieldFilter,
  update: updateNameFieldFilter,
  reset: resetNameFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_name",
  type: "string",
  label: "ຊື່",
  value: "",
  inputAttributes: {
    placeholder: "ຊື່",
    class: "h-[40px]",
  },
});

const {
  value: descriptionFieldFilter,
  update: updateDescriptionFieldFilter,
  reset: resetDescriptionFieldFilter,
} = useRefRef<DynamicField>({
  name: "filter_like_by_description",
  type: "string",
  label: "ລາຍລະອຽດ",
  value: "",
  inputAttributes: {
    placeholder: "ລາຍລະອຽດ",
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
  label: "ສ້າງເມື່ອ",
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
  label: "ແກ້ໄຂເມື່ອ",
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
  resetNameFieldFilter();
  resetDescriptionFieldFilter();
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
  label: "title",
  value: "",
});

const {
  value: descriptionFieldSort,
  update: updateDescriptionFieldSort,
  reset: resetDescriptionFieldSort,
} = useRefRef<DynamicField>({
  id: "description",
  name: "sort_by_description",
  type: "sort",
  label: "description",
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
  () => roleData.value?.data,
  (v) => {
    data.value = sortData(mutateData(v || []), {
      sort_by_no: noSort.value.value,
      sort_by_title: titleFieldSort.value.value,
      sort_by_description: descriptionFieldSort.value.value,
      sort_by_created_at: createdAtFieldSort.value.value,
      sort_by_updated_at: updatedAtFieldSort.value.value,
    });
    originalData.value = mutateData(v || []);
  },
);

function handleResetFieldSorts() {
  resetNoSort();
  resetTitleFieldSort();
  resetDescriptionFieldSort();
  resetCreatedAtFieldSort();
  resetUpdatedAtFieldSort();
}

function handleFieldFilterChange(e: any) {
  updateNameFieldFilter("value", e.value, e.name);
  updateDescriptionFieldFilter("value", e.value, e.name);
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
  updateTitleFieldSort("value", e.value, e.name);
  updateDescriptionFieldSort("value", e.value, e.name);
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

  if (e === parseInt(totalCountGuides.value)) {
    updateDataTableFilters("limit", parseInt(totalCountGuides.value));
  }

  updateDataTableFilters(
    "limit",
    e === parseInt(totalCountGuides.value) ? parseInt(totalCountGuides.value) : e,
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
  reset: resetTitleField,
  update: updateTitleField,
} = useRefRef<DynamicField>({
  name: "title",
  type: "string",
  label: "ຊື່",
  value: "",
  inputAttributes: {
    placeholder: "ຊື່",
    class: "h-[40px]",
  },
});

const {
  value: parentGuideField,
  update: updateParentGuideField,
  reset: resetParentGuideField,
} = useRefRef<DynamicField>({
  name: "parent_guide",
  type: "selector",
  label: "ຫົວຂໍ້ຫັຼກ",
  value: "",
  options: [],
  inputAttributes: {
    appendToBody: true,
    placeholder: "ຫົວຂໍ້ຫັຼກ",
    label: "name",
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
  label: "ລຳດັບການສະແດງ",
  value: 0,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    minFractionDigits: 0,
    maxFractionDigits: 0,
    placeholder: "ລຳດັບການສະແດງ",
    class: "h-[40px]",
  },
});

const {
  value: descriptionField,
  update: updateDescriptionField,
  reset: resetDescriptionField,
} = useRefRef<DynamicField>({
  name: "description",
  type: "editor",
  label: "ລາຍລະອຽດ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ລາຍລະອຽດ",
  },
});

const {
  value: imageField,
  update: updateImageField,
  reset: resetImageField,
} = useRefRef<DynamicField>({
  name: "image",
  type: "image",
  label: "ຮູບພາບ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ຮູບພາບ",
    class: "h-[40px]",
  },
});

const idActiveUpdated = ref();

function handleFormFieldsChange(e: any) {
  if (e.isNull === undefined) {
    updateTitleField("value", e.value, e.name);
    updateDescriptionField("value", e.value, e.name);
    updateParentGuideField("value", e.value, e.name);
    updateImageField("value", e.value, e.name);
    updateOrderNumberField("value", e.value, e.name);
  } else {
    updateDescriptionField("isNull", e.isNull, e.name);
    updateParentGuideField("isNull", e.isNull, e.name);
    updateImageField("isNull", e.isNull, e.name);
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  try {
    function handleResponse(res: any) {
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
    }

    isCreating.value = true;
    const res = await $ppFetch<Response<any>>(apiPath.guide.createOne, {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "POST",
      body: {
        title: e.title,
        description: e.description || undefined,
        order_number: e.order_number || 0,
        parent_id: e.parent_guide?.id || undefined,
      },
    });

    if (e["image"]) {
      const formData = new FormData();
      formData.append("file", e["image"]);
      const resUploaded = await $ppFetch<Response<any>>(
        apiPath.guide.manageImage + "/upload/" + res.data.id,
        {
          ignoreResponseError: true,
          method: "post",
          body: formData,
        },
      );
    }

    handleResponse(res);
  } finally {
    isCreating.value = false;
  }
}

function handleCreatedFormOnUpdatingData() {
  updateParentGuideField("options", guideSelectors.value);
}

function handleResetFields() {
  resetTitleField();
  resetDescriptionField();
  resetParentGuideField();
  resetOrderNumberField();
  resetImageField();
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

        dataTableFilters.value = {
          ...dataTableFilters.value,
        };
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isUpdating.value = true;
    const res = await $ppFetch<Response<any>>(
      apiPath.guide.updateOne + "/" + idActiveUpdated.value,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "PUT",
        body: {
          title: e.title,
          description: e.description || undefined,
          parent_id: e.parent_guide?.id || undefined,
          order_number: e.order_number || undefined,
          clear_parent_id: parentGuideField.value.isNull || undefined,
          clear_description: descriptionField.value.isNull || undefined,
        },
      },
    );

    if (imageField.value.isNull) {
      if (imageField.value.defaultValue) {
        const resDeletedImage = await $ppFetch<Response<any>>(
          apiBaseUrl + apiPath.guide.manageImage + "/delete/" + idActiveUpdated.value,
          {
            ignoreResponseError: true,
            method: "post",
          },
        );
      }
    } else {
      if (e["image"]) {
        const formData = new FormData();
        formData.append("file", e["image"]);
        const resUploaded = await $ppFetch<Response<any>>(
          apiBaseUrl + apiPath.guide.manageImage + "/upload/" + idActiveUpdated.value,
          {
            ignoreResponseError: true,
            method: "post",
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
  const parentGuide = {
    id: data.value[e]?.parent_guide?.id,
    name: data.value[e]?.parent_guide?.title,
  };

  idActiveUpdated.value = data.value[e]?.id || "";
  const profileImagePath = data.value[e]?.image_path || "";
  updateTitleField("value", data.value[e]?.title || "");
  updateOrderNumberField("value", data.value[e]?.order_number || 0);
  updateDescriptionField("value", data.value[e]?.description || "");
  updateDescriptionField("canBeNull", true);
  updateParentGuideField("options", guideSelectors.value);
  updateParentGuideField("value", data.value[e]?.parent_guide?.id ? parentGuide : "");
  updateImageField("value", profileImagePath);
  updateImageField(
    "defaultValue",
    profileImagePath
      ? `${apiBaseUrl}${apiPath.image.read}?q=guides/compressed_${profileImagePath}`
      : "",
  );
  updateImageField("canBeNull", true);
}

async function handleDeleteOne(index: number) {
  try {
    function handleResponse(res: any) {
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
    const res = await $ppFetch<Response<any>>(
      apiPath.guide.delete + "?id=" + data.value[index]?.id,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },

        method: "DELETE",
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

    const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
    const res = await $ppFetch<Response<any>>(
      apiPath.guide.delete +
        qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "DELETE",
      },
    );
    handleResponse(res);
  } finally {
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
    { name: "ຄຸ່ມື/ສະເຕັບ", url: "/management/guides" },
  ]),
);
</script>

<template>
  <PreLoad>
    <NoPermissionAllowed v-if="!isGuideAllowed && !featureStore.globalLoading" />
    <template v-else>
      <div class="management-breadcrumb mb-4">
        <Breadcrumb :breadcrumbList />
      </div>
      <DataTable
        sort-mode="attached"
        create-form-title="ເພີ່ມຂໍ້ມູນ"
        update-form-title="ອັບເດດຂໍ້ມູນ"
        id="guide-management"
        :rows="data"
        :rowStatus
        :columns="guideColumns"
        :totalCount="totalCountGuides"
        v-model:globalSearch="dataTableFilters.filter_global"
        @globalSearchSubmit="handleGlobalSearchSubmit"
        :fieldsFilter="[
          nameFieldFilter,
          descriptionFieldFilter,
          createdAtBetweenFieldFilter,
          updatedAtBetweenFieldFilter,
        ]"
        :fieldsSort="[
          noSort,
          titleFieldSort,
          descriptionFieldSort,
          createdAtFieldSort,
          updatedAtFieldSort,
        ]"
        :numberOfRowPerPage="dataTableFilters.limit"
        :currentPage="dataTableFilters.current_page"
        v-model:isCreatedDialogOpen="isCreatedDialogOpen"
        v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
        :createdFormFields="[
          titleField,
          parentGuideField,
          orderNumberField,
          descriptionField,
          imageField,
        ]"
        :updatedFormFields="[
          titleField,
          parentGuideField,
          orderNumberField,
          descriptionField,
          imageField,
        ]"
        :createdFormSchema="createdGuideSchema"
        :updatedFormSchema="updatedGuideSchema"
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
        :disabled-deleting-forever="true"
        :is-creating
        :is-updating
      />
    </template>
  </PreLoad>
</template>
