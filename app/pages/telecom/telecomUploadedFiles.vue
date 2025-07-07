<script setup lang="tsx">
import { fetchPaginatedData, storeToRefs } from "#imports";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createdMenuSchema, updatedMenuSchema } from "@/schemas/menu.schema";
import type { DynamicField } from "@/types/field";
import { Icon } from "@iconify/vue";
import { createColumnHelper, type ColumnDef } from "@tanstack/vue-table";
import _ from "lodash";
import Checkbox from "primevue/checkbox";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { telecomProviders, type TelecomUploadedFile } from "~/interfaces/models/telecom.model";
import { telecomCheckingIncorrectDataSchema } from "~/schemas/telecom.schema";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { dynamicMultiSort } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { exportTableToExcelFromJson } from "~/utils/xlsx";

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = ref(true);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const screenWidth = window.innerWidth;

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

const telecomUploadedFileData = ref<TelecomUploadedFile[]>([]);

onMounted(() => {
  const storedTelecomUploadedFileData = localStorage.getItem("telecom_uploaded_file_data");

  if (storedTelecomUploadedFileData) {
    let parsedStoredTelecomUploadedFileData = [];
    try {
      parsedStoredTelecomUploadedFileData = JSON.parse(storedTelecomUploadedFileData);
    } catch (e) {}
    telecomUploadedFileData.value = Array.isArray(parsedStoredTelecomUploadedFileData)
      ? parsedStoredTelecomUploadedFileData
      : [];
  }
});

onMounted(() => {
  const tufProvider = localStorage.getItem("tuf_provider");
  if (tufProvider) {
    let parsedTufProvider = "";
    try {
      parsedTufProvider = JSON.parse(tufProvider) || "";
    } catch (e) {}

    updateTelecomProviderField("value", parsedTufProvider);
    parsedTufProvider;
  }

  const tufDate = localStorage.getItem("tuf_date");
  if (tufDate) {
    let parsedTufDate: any[] = [];
    try {
      parsedTufDate = JSON.parse(tufDate) || [];
    } catch (e) {}
    if (
      parsedTufDate?.length &&
      parsedTufDate.length === 2 &&
      !isValidDate(parsedTufDate?.[0]) &&
      !isValidDate(parsedTufDate?.[1])
    ) {
    }
    updateTelecomDateField("value", [new Date(parsedTufDate[0]), new Date(parsedTufDate[1])]);
  }
});

function sortData(v: TelecomUploadedFile[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "provider", order: sorts?.["sort_by_provider"] },
    { key: "ymd", order: sorts?.["sort_by_ymd"] },
    { key: "file_name", order: sorts?.["sort_by_file_name"] },
    { key: "status", order: sorts?.["sort_by_status"] },
  ]);
}

function mutateData(v: TelecomUploadedFile[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.limit
      ? index + 1 + (dataTableFilters.value.current_page - 1) * dataTableFilters.value.limit
      : index + 1,
    readable_ymd: dayjs(value.ymd, "YYYYMMDD").format(dateStr.date),
    can_delete_row: true,
  }));
}

const data = ref<TelecomUploadedFile[]>([]);
const originalData = ref<TelecomUploadedFile[]>([]);

function globalFilter(data: TelecomUploadedFile[], inputValue: string) {
  return data.filter((v) => {
    return (
      v.provider.includes(inputValue) ||
      v.ymd?.includes(inputValue) ||
      v.file_name.includes(inputValue) ||
      v.status.includes(inputValue)
    );
  });
}

const dataLength = ref(0);

watch(originalData, (v) => {
  dataLength.value = v.length;
});

const columnHelper = createColumnHelper<TelecomUploadedFile>();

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

const mainColumns: ColumnDef<TelecomUploadedFile, any>[] = [
  columnHelper.accessor(
    (r, i) => getSerialNumber(i, dataTableFilters.value.current_page, dataTableFilters.value.limit),
    {
      enableResizing: false,
      id: "no",
      cell: (info) => info.getValue(),
      header: () => "ລຳດັບ",
      footer: (props) => props.column.id,
    },
  ),
  columnHelper.accessor((row) => row.provider, {
    id: "provider",
    cell: (info) => info.getValue(),
    header: () => "ຜູ້ໃຫ້ບໍລິການ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.2,
  }),
  columnHelper.accessor((row) => dayjs(row.ymd, "YYYYMMDD").format(dateStr.date), {
    id: "ymd",
    cell: (info) => info.getValue(),
    header: () => "ວັນທີ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.2,
  }),
  columnHelper.accessor((row) => row.file_name, {
    id: "file_name",
    cell: (info) => info.getValue(),
    header: () => "ຊື່ໄຟລ໌",
    footer: (props) => props.column.id,
    size: screenWidth * 0.2,
  }),
  columnHelper.accessor((row) => row.status, {
    id: "status",
    cell: (info) => info.getValue(),
    header: () => "ສະຖານະ",
    footer: (props) => props.column.id,
    size: screenWidth * 0.2,
  }),
];

const telecomColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  telecomColumns.value = [...(rowStatus.value === "found" ? [selectColumn] : []), ...mainColumns];
});

function handleResetFieldFilters() {}

const noFieldSort = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "no",
  value: "",
});

const providerFieldSort = useRefRef<DynamicField>({
  id: "provider",
  name: "sort_by_provider",
  type: "sort",
  label: "provider",
  value: "",
});

const ymdFieldSort = useRefRef<DynamicField>({
  id: "ymd",
  name: "sort_by_ymd",
  type: "sort",
  label: "ymd",
  value: "desc",
});

const fileNameFieldSort = useRefRef<DynamicField>({
  id: "file_name",
  name: "sort_by_file_name",
  type: "sort",
  label: "file_name",
  value: "",
});

const statusFieldSort = useRefRef<DynamicField>({
  id: "status",
  name: "sort_by_status",
  type: "sort",
  label: "status",
  value: "",
});

function fullOptionFilter(data: TelecomUploadedFile[]) {
  return fetchPaginatedData(
    sortData(data || [], {
      sort_by_no: noFieldSort.value.value.value,
      sort_by_provider: providerFieldSort.value.value.value,
      sort_by_ymd: ymdFieldSort.value.value.value,
      sort_by_file_name: fileNameFieldSort.value.value.value,
      sort_by_status: statusFieldSort.value.value.value,
    }),
    dataTableFilters.value.current_page,
    dataTableFilters.value.limit,
  ).data;
}

watch(
  () => telecomUploadedFileData.value,
  (v) => {
    const result = globalFilter(mutateData(v || []), dataTableFilters.value.filter_global || "");
    if (result.length > 0) {
      rowStatus.value = "found";
    } else {
      rowStatus.value = "not found";
    }
    data.value = fullOptionFilter(result);
    originalData.value = mutateData(v || []);
  },
);

function handleResetFieldSorts() {
  noFieldSort.reset();
  providerFieldSort.reset();
  ymdFieldSort.reset();
  fileNameFieldSort.reset();
  statusFieldSort.reset();
}

function handleFieldFilterChange(e: any) {}

function handleGlobalSearchSubmit() {
  const filterGlobalValue = dataTableFilters.value?.filter_global || "";
  updateDataTableFilters("current_page", 1);
  updateDataTableFilters("offset", undefined);

  updateDataTableFilters("filter_global", filterGlobalValue);

  const filteredOriginalData = globalFilter(originalData.value, filterGlobalValue);

  if (filterGlobalValue) {
    data.value = fullOptionFilter(filteredOriginalData);
    dataLength.value = filteredOriginalData.length;
  } else {
    data.value = fullOptionFilter(originalData.value);
    dataLength.value = originalData.value.length;
  }

  if (data.value.length > 0) {
    rowStatus.value = "found";
  } else {
    rowStatus.value = "not found";
  }
}

function handleFieldSortChange(e: any) {
  noFieldSort.update("value", e.value, e.name);
  providerFieldSort.update("value", e.value, e.name);
  ymdFieldSort.update("value", e.value, e.name);
  fileNameFieldSort.update("value", e.value, e.name);
  statusFieldSort.update("value", e.value, e.name);
}

function handleFilterSubmit(e: any) {}

function handleSortSubmit(e: any) {
  data.value = fetchPaginatedData(
    sortData(originalData.value, e),
    dataTableFilters.value.current_page,
    dataTableFilters.value.limit,
  ).data;
}

function handleResetFilters(e: any) {
  handleResetFieldFilters();
  handleResetFieldSorts();
  resetDataTableFilters();
  data.value = fullOptionFilter(originalData.value);
}

function handlePageSelectionChange(e: any) {
  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("current_page", 1);

  updateDataTableFilters("limit", e);

  data.value = fullOptionFilter(
    globalFilter(originalData.value, dataTableFilters.value.filter_global || ""),
  );
}

function handlePaginationChange(e: any) {
  updateDataTableFilters("current_page", e);
  updateDataTableFilters("offset", (e - 1) * (dataTableFilters.value.limit || 0));
  data.value = fullOptionFilter(
    globalFilter(originalData.value, dataTableFilters.value.filter_global || ""),
  );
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
  label: "ຊື່",
  value: "",
  inputAttributes: {
    placeholder: "ຊື່",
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
  label: "Path",
  value: "",
  inputAttributes: {
    placeholder: "Path",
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
  label: "ລຳດັບການສະແດງ",
  value: undefined,
  inputAttributes: {
    minFractionDigits: 0,
    maxFractionDigits: 0,
    placeholder: "ລຳດັບການສະແດງ",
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
  label: "ເມນູຫັຼກ",
  value: "",
  options: [],
  inputAttributes: {
    appendToBody: true,
    placeholder: "ເມນູຫັຼກ",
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
  label: "ບົດບາດ",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "h-[40px]",
  },
  inputAttributes: {
    appendToBody: true,
    placeholder: "ບົດບາດ",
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
  label: "ເຄື່ອນໄຫວ",
  value: true,
  disableLabel: true,
  inputAttributes: {
    placeholder: "ເຄື່ອນໄຫວ",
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
  disableErrorMessage: true,
  options: telecomProviders,
  fieldControllerAttributes: {},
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
  value: null,
  disableErrorMessage: true,
  fieldControllerAttributes: {},
  inputAttributes: {
    dateFormat: "dd/mm/yy",
    selectionMode: "range",
    placeholder: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
    class: "h-[35px]",
  },
});

const idActiveUpdated = ref();

function handleFormSearchingFieldsChange(e: any) {
  if (e.isNull === undefined) {
    updateTelecomProviderField("value", e.value, e.name);
    updateTelecomDateField("value", e.value, e.name);
  } else {
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {}

function handleCreatedFormOnUpdatingData() {}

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

async function handleUpdatedFormFieldsSubmit(e: any) {}

function handleUpdatedFormOnUpdatingData(e: any) {}

async function handleDeleteOne(index: number) {}

async function handleDeleteAll(indexes: number[]) {}

async function handleDeleteOneForever(index: number) {}

async function handleDeleteAllForever(indexes: number[]) {}

function handleExportXlsxTableData(inputData: any) {
  const result = _.map(
    inputData.map((v, i) => ({
      i: i + 1,
      ...v,
    })),
    (obj) => _.pick(obj, ["i", "provider", "ymd", "file_name", "status"]),
  );

  const firstDate = inputData[0].ymd;
  const isSameDate = inputData.every(
    (row) =>
      dayjs(firstDate, "YYYYMMDD").format("DD/MM/YYYY") ===
      dayjs(row.ymd, "YYYYMMDD").format("DD/MM/YYYY"),
  );

  const sortedDates = inputData.sort(
    (a, b) => dayjs(a.ymd, "YYYYMMDD").valueOf() - dayjs(b.ymd, "YYYYMMDD").valueOf(),
  );

  const startDate = dayjs(sortedDates[0].ymd, "YYYYMMDD").format("YYYYMMDD");
  const endDate = dayjs(sortedDates[sortedDates.length - 1].ymd, "YYYYMMDD").format("YYYYMMDD");

  let excelName = `${telecomProviderField.value.value.name.toUpperCase()}_${isSameDate ? dayjs(firstDate, "YYYYMMDD").format("YYYYMMDD") : `${startDate}-${endDate}`}`;

  exportTableToExcelFromJson(result, excelName, [
    ["ລຳດັບ", "ຜູ້ໃຫ້ບໍລິການ", "ວັນທີ", "ຊື່ໄຟລ໌", "ສະຖານະ"],
  ]);
}

async function handleSearchIncorrectDataSubmit(e: any) {
  localStorage.setItem("tuf_provider", JSON.stringify(e.telecom_provider));
  localStorage.setItem("tuf_date", JSON.stringify(e.telecom_date));

  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        telecomUploadedFileData.value = res.data;
        localStorage.setItem("telecom_uploaded_file_data", JSON.stringify(res.data));
      } else {
        addToast(JSON.stringify(res.errors), "error");
        rowStatus.value = "not found";
      }
    }
    rowStatus.value = "loading";
    dataLength.value = 0;
    const telecomDate =
      e.telecom_date && e.telecom_date.length === 2
        ? [
            dayjs(e.telecom_date[0]).utc(true).format("YYYY-MM-DD"),
            dayjs(e.telecom_date[1]).utc(true).format("YYYY-MM-DD"),
          ]
        : "";
    const res = await $ppFetch<Response<TelecomUploadedFile[]>>(
      apiPath.reconcile.getUploadedFileData,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "POST",
        body: {
          start_date: telecomDate ? telecomDate[0] : undefined,
          end_date: telecomDate ? telecomDate[1] : undefined,
          provider: e.telecom_provider.id || undefined,
        },
      },
    );
    handleResponse(res);
  } finally {
  }
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ກວດສອບລາຍການດຸ່ນດ່ຽງ", url: "/telecom-checking-balances" },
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
          <div class="form max-w-[800px]">
            <DynamicForm
              @input-change="handleFormSearchingFieldsChange"
              :schema="telecomCheckingIncorrectDataSchema"
              @submit="handleSearchIncorrectDataSubmit"
              class="mt-0"
              :fieldList="[telecomProviderField, telecomDateField]"
              :dynamicFormLayoutAttrs="{
                class: `mt-0 grid md-grid-cols-3 gap-y-4 lg-grid-cols-3 md:gap-4`,
              }"
            >
              <template #btn-submit-2>
                <div class="flex items-end h-full">
                  <button
                    label="Submit"
                    type="submit"
                    class="w-[120px] justify-center items-center p-2 flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
                  >
                    <Icon
                      icon="mdi:search"
                      height="none"
                      :style="{ width: '20px', height: '20px' }"
                    />
                    <span class="ml-1">ກວດຂໍ້ມູນ</span>
                  </button>
                </div>
              </template>
            </DynamicForm>
          </div>
        </div>
        <div class="overflow-auto grid">
          <DataTable
            sort-mode="attached"
            id="menu-management"
            create-form-title="ເພີ່ມຂໍ້ມູນ"
            update-form-title="ອັບເດດຂໍ້ມູນ"
            :rows="data"
            :rowStatus
            :columns="telecomColumns"
            :totalCount="dataLength.toString()"
            v-model:globalSearch="dataTableFilters.filter_global"
            @globalSearchSubmit="handleGlobalSearchSubmit"
            :fieldsFilter="[]"
            :fieldsSort="[
              providerFieldSort.value.value,
              ymdFieldSort.value.value,
              fileNameFieldSort.value.value,
              statusFieldSort.value.value,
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
            @exportXlsxTableData="handleExportXlsxTableData(data)"
            @createdFormOnUpdatingData="handleCreatedFormOnUpdatingData"
            @createdFormFieldsChange=""
            @createdFormFieldsSubmit="handleCreatedFormFieldsSubmit"
            @createdFormOnHidden="handleFormOnHidden"
            @updatedFormFieldsChange=""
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
            disabled-deleting
            disabled-filter
            disabled-creating
            disabled-action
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
