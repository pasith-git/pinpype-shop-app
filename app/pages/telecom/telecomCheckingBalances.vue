<script setup lang="tsx">
import { fetchPaginatedData, formatNumber } from "#imports";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createdMenuSchema, updatedMenuSchema } from "@/schemas/menu.schema";
import type { DynamicField } from "@/types/field";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { Icon } from "@iconify/vue";
import { createColumnHelper, type ColumnDef } from "@tanstack/vue-table";
import _ from "lodash";
import { storeToRefs } from "pinia";
import Checkbox from "primevue/checkbox";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { RoleSystem } from "~/interfaces/models/role.model";
import type Telecom from "~/interfaces/models/telecom.model";
import { telecomProviders, type IncorrectTelecom } from "~/interfaces/models/telecom.model";
import { telecomCheckingIncorrectDataSchema } from "~/schemas/telecom.schema";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { dynamicMultiSort } from "~/utils/array";
import { generateBreadcrumb } from "~/utils/feature";
import { hasAtLeastOnePermissionOrRole } from "~/utils/permission";
import { exportTableToExcelFromJson } from "~/utils/xlsx";
import IncorrectTelecomDataTable from "~/views/data-table/IncorrectTelecomDataTable.vue";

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

const incorrectTelecomData = ref<Telecom[]>([]);
const incorrectTelecomRecordData = ref<Telecom[]>([]);

function sortData(v: Telecom[], sorts: any) {
  return dynamicMultiSort(v, [
    { key: "no", order: sorts?.["sort_by_no"] },
    { key: "transaction_id", order: sorts?.["sort_by_transaction_id"] },
    { key: "request_date", order: sorts?.["sort_by_request_date"] },
    { key: "types", order: sorts?.["sort_by_types"] },
    { key: "phone_no", order: sorts?.["sort_by_phone_no"] },
    { key: "amount", order: sorts?.["sort_by_amount"] },
    { key: "mistake", order: sorts?.["sort_by_mistake"] },
  ]);
}

function mutateData(v: Telecom[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.limit
      ? index + 1 + (dataTableFilters.value.current_page - 1) * dataTableFilters.value.limit
      : index + 1,
    can_delete_row: true,
    readable_request_date: dayjs(value.request_date).format(dateStr.dateTime),
  }));
}

const data = ref<Telecom[]>([]);
const originalData = ref<Telecom[]>([]);

function globalFilter(data: Telecom[], inputValue: string) {
  return data.filter((v) => {
    return (
      v.transaction_id.includes(inputValue) ||
      v.readable_request_date?.includes(inputValue) ||
      v.types.includes(inputValue) ||
      v.phone_no.includes(inputValue) ||
      v.amount.toString().includes(inputValue) ||
      v.mistake.includes(inputValue)
    );
  });
}

const dataLength = ref(0);

watch(originalData, (v) => {
  dataLength.value = v.length;
});

const columnHelper = createColumnHelper<Telecom>();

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

const mainColumns: ColumnDef<Telecom, any>[] = [
  columnHelper.accessor((r, i) => i + 1, {
    enableResizing: false,
    id: "no",
    cell: (info) => info.getValue(),
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.transaction_id, {
    id: "transaction_id",
    cell: (info) => info.getValue(),
    header: () => "ລະຫັດລາຍການ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.readable_request_date, {
    id: "request_date",
    cell: (info) => info.getValue(),
    header: () => "ວັນທີ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.types, {
    id: "types",
    cell: (info) => info.getValue(),
    header: () => "ປະເພດເບີ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.phone_no, {
    id: "phone_no",
    cell: (info) => info.getValue(),
    header: () => "ເບີໂທ/ລະຫັດລູກຄ້າ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => formatNumber(row.amount), {
    id: "amount",
    cell: (info) => info.getValue(),
    header: () => "ຈຳນວນເງິນ",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.mistake, {
    id: "mistake",
    cell: (info) => info.getValue(),
    header: () => "ຜິດດ່ຽງເບື້ອງ",
    footer: (props) => props.column.id,
  }),
];

const telecomColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  telecomColumns.value = [...(rowStatus.value === "found" ? [selectColumn] : []), ...mainColumns];
});

function handleResetFieldFilters() {}

const noSortField = useRefRef<DynamicField>({
  id: "no",
  name: "sort_by_no",
  type: "sort",
  label: "no",
  value: "",
});

const transactionIdSortField = useRefRef<DynamicField>({
  id: "transaction_id",
  name: "sort_by_transaction_id",
  type: "sort",
  label: "transaction_id",
  value: "",
});

const requestDateSortField = useRefRef<DynamicField>({
  id: "request_date",
  name: "sort_by_request_date",
  type: "sort",
  label: "request_date",
  value: "desc",
});

const typesSortField = useRefRef<DynamicField>({
  id: "types",
  name: "sort_by_types",
  type: "sort",
  label: "types",
  value: "",
});

const phoneNoSortField = useRefRef<DynamicField>({
  id: "phone_no",
  name: "sort_by_phone_no",
  type: "sort",
  label: "phone_no",
  value: "",
});

const amountSortField = useRefRef<DynamicField>({
  id: "amount",
  name: "sort_by_amount",
  type: "sort",
  label: "amount",
  value: "",
});

const mistackSortField = useRefRef<DynamicField>({
  id: "mistake",
  name: "sort_by_mistake",
  type: "sort",
  label: "mistake",
  value: "",
});

function fullOptionFilter(data: Telecom[]) {
  return fetchPaginatedData(
    sortData(data || [], {
      sort_by_no: noSortField.value.value.value,
      sort_by_transaction_id: transactionIdSortField.value.value.value,
      sort_by_request_date: requestDateSortField.value.value.value,
      sort_by_types: typesSortField.value.value.value,
      sort_by_phone_no: phoneNoSortField.value.value.value,
      sort_by_amount: amountSortField.value.value.value,
      sort_by_mistake: mistackSortField.value.value.value,
    }),
    dataTableFilters.value.current_page,
    dataTableFilters.value.limit,
  ).data;
}

watch(
  () => incorrectTelecomData.value,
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

function handleResetSortFields() {
  noSortField.reset();
  transactionIdSortField.reset();
  requestDateSortField.reset();
  typesSortField.reset();
  phoneNoSortField.reset();
  amountSortField.reset();
  mistackSortField.reset();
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

function handleSortFieldChange(e: any) {
  noSortField.update("value", e.value, e.name);
  transactionIdSortField.update("value", e.value, e.name);
  requestDateSortField.update("value", e.value, e.name);
  typesSortField.update("value", e.value, e.name);
  phoneNoSortField.update("value", e.value, e.name);
  amountSortField.update("value", e.value, e.name);
  mistackSortField.update("value", e.value, e.name);
}

function handleFilterSubmit(e: any) {}

function handleSortSubmit(e: any) {
  data.value = fetchPaginatedData(
    sortData(originalData.value, e),
    dataTableFilters.value.current_page,
    dataTableFilters.value.limit,
  ).data;
}

function handleResetFilters() {
  handleResetFieldFilters();
  handleResetSortFields();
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

const telecomProviderField = useRefRef<DynamicField>({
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

const telecomDateField = useRefRef<DynamicField>({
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

function handleFormSearchingFieldsChange(e: any) {
  if (e.isNull === undefined) {
    telecomProviderField.update("value", e.value, e.name);
    telecomDateField.update("value", e.value, e.name);
  } else {
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {}

function handleCreatedFormOnUpdatingData() {}

function handleResetFields() {}

function handleFormOnHidden(e: any) {
  handleResetFields();
}

async function handleUpdatedFormFieldsSubmit(e: any) {}

function handleUpdatedFormOnUpdatingData(e: any) {}

async function handleDeleteOne(index: number) {}

async function handleDeleteAll(indexes: number[]) {}

async function handleDeleteOneForever(index: number) {}

async function handleDeleteAllForever(indexes: number[]) {}

function handleExportXlsxTableData() {
  const result = _.map(
    data.value.map((v, i) => ({
      i: i + 1,
      ...v,
    })),
    (obj) =>
      _.pick(obj, [
        "i",
        "transaction_id",
        "request_date",
        "types",
        "phone_no",
        "amount",
        "mistake",
      ]),
  );
  exportTableToExcelFromJson(result, undefined, [
    [
      "ລຳດັບ",
      "ລະຫັດລາຍການ",
      "ວັນທີ",
      "ປະເພດເບີ",
      "ເບີໂທ/ລະຫັດລູກຄ້າ",
      "ຈຳນວນເງິນ",
      "ຜິດດ່ຽງເບື້ອງ",
    ],
  ]);
}

async function handleSearchIncorrectDataSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        incorrectTelecomData.value = res.data.data;
        incorrectTelecomRecordData.value = res.data.total;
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
    const res = await $ppFetch<Response<IncorrectTelecom>>(apiPath.reconcile.getIncorrectData, {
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
    });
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
              :fieldList="[telecomProviderField.value.value, telecomDateField.value.value]"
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
            create-form-title="Create menu"
            update-form-title="Update menu"
            :rows="data"
            :rowStatus
            :columns="telecomColumns"
            :totalCount="dataLength.toString()"
            v-model:globalSearch="dataTableFilters.filter_global"
            @globalSearchSubmit="handleGlobalSearchSubmit"
            :fieldsFilter="[]"
            :fieldsSort="[
              transactionIdSortField.value.value,
              requestDateSortField.value.value,
              typesSortField.value.value,
              phoneNoSortField.value.value,
              amountSortField.value.value,
              mistackSortField.value.value,
            ]"
            :numberOfRowPerPage="dataTableFilters.limit"
            :currentPage="dataTableFilters.current_page"
            v-model:isCreatedDialogOpen="isCreatedDialogOpen"
            v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
            :createdFormFields="[]"
            :updatedFormFields="[]"
            :createdFormSchema="createdMenuSchema"
            :updatedFormSchema="updatedMenuSchema"
            @exportXlsxTableData="handleExportXlsxTableData"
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
            @fieldSortChange="handleSortFieldChange"
            @sortSubmit="handleSortSubmit"
            disabled-deleting-forever
            disabled-deleting
            disabled-filter
            disabled-creating
            disabled-action
            :is-creating
            :is-updating
          >
            <template #panel-under-global-search v-if="incorrectTelecomRecordData.length > 0">
              <div class="mt-3">
                <div class="text-xl underline text-[#4c5c79]">
                  ຜູ້ໃຫ້ບໍລິການ
                  <span class="font-bold">{{ telecomProviderField.value.value.value?.name }}</span>
                </div>
                <div class="text-xl text-[#4c5c79]">
                  ລາຍການເຄື່ອນໄຫວລະຫວ່າງວັນທີ
                  <span class="font-bold">{{
                    dayjs(telecomDateField.value.value.value?.[0]).utc(true).format("DD/MM/YYYY")
                  }}</span>
                  ຫາ
                  <span class="font-bold">{{
                    dayjs(telecomDateField.value.value.value?.[1]).utc(true).format("DD/MM/YYYY")
                  }}</span>
                </div>
                <IncorrectTelecomDataTable
                  class="mt-3"
                  :rows="incorrectTelecomRecordData"
                  :row-status="incorrectTelecomRecordData.length > 0 ? 'found' : 'not found'"
                />
              </div>
            </template>
            <template #panel-left-header v-if="originalData.length > 0">
              <div class="flex items-center h-[35px] ml-3 text-xl text-[#4c5c79]">
                ລາຍກາຍຜິດດ່ຽງຈຳນວນ
                <span class="font-bold mx-1">{{ originalData.length.toLocaleString() }}</span>
                ລາຍການ, ລວມເປັນເງິນ
                <span class="font-bold mx-1">{{
                  formatNumber(originalData.reduce((sum, v) => sum + v.amount || 0, 0))
                }}</span>
                ກີບ
              </div>
            </template>
          </DataTable>
        </div>
      </div>
    </template>
  </PreLoad>
</template>
