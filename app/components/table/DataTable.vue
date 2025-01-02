<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import {
  FlexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useVueTable,
  type AccessorColumnDef,
  type AccessorKeyColumnDef,
  type ExpandedState,
  type RowSelectionState,
  type TableOptionsWithReactiveData,
} from "@tanstack/vue-table";
import _ from "lodash";
import Button from "primevue/button";
import ConfirmDialog from "primevue/confirmdialog";
import Dialog from "primevue/dialog";
import InputText from "primevue/inputtext";
import Menu from "primevue/menu";
import Popover from "primevue/popover";
import Select from "primevue/select";
import { useConfirm } from "primevue/useconfirm";
import { computed, ref, Teleport } from "vue";
import message from "~/constants/message.constant";
import { useFeatureStore } from "~/store/feature";
import type { DynamicField } from "~/types/field";
import DynamicForm from "../form/DynamicForm.vue";
import Spinner01 from "../loaders/Spinner01.vue";
import EllipsisPagination from "../pagination/EllipsisPagination.vue";

interface ChildTable {
  title?: string;
  type: "object" | "array";
  accessor: string;
  columns: string[];
}

export type RowStatus = "idle" | "loading" | "not found" | "found";

type DataTableProps = {
  sortMode?: string;
  id?: string;
  columns: AccessorKeyColumnDef<any, any>[] | AccessorColumnDef<any, any>[];
  createForm?: any;
  updateForm?: any;
  rows: any[];
  rowStatus: RowStatus;
  totalCount?: string;
  createFormTitle: string;
  createdFormFields?: DynamicField[];
  createdFormGroupFields?: { name: string; fieldList: DynamicField[] }[];
  createdFormSchema?: any;
  updateFormTitle: string;
  updatedFormFields?: DynamicField[];
  updatedFormGroupFields?: { name: string; fieldList: DynamicField[] }[];
  updatedFormSchema?: any;
  currentPage: number;
  numberOfRowPerPage: number;
  fieldsFilter: DynamicField[];
  fieldsSort: DynamicField[];
  childTables?: ChildTable[];
  disabledAction?: boolean;
  disabledFilter?: boolean;
  disabledSort?: boolean;
  disabledCreating?: boolean;
  disabledUpdating?: boolean;
  disabledDeletingForever?: boolean;
  disabledDeleting?: boolean;
  isCreating?: boolean;
  isUpdating?: boolean;
};

const { addToast } = useToast();

const emits = defineEmits([
  "handleAction",
  "fieldFilterChange",
  "filterSubmit",
  "fieldSortChange",
  "sortSubmit",
  "paginationChange",
  "pageSelectionChange",
  "resetFilters",
  "createdFormFieldsChange",
  "onInput",
  "onSearch",
  "createdFormFieldsSubmit",
  "createdFormOnHidden",
  "createdFormOnUpdatingData",
  "updatedFormFieldsChange",
  "updatedFormFieldsSubmit",
  "updatedFormOnHidden",
  "updatedFormOnUpdatingData",
  "globalSearchSubmit",
  "exportXlsxTableData",
  "deleteAll",
  "deleteOne",
  "deleteAllForever",
  "deleteOneForever",
]);

const globalSearch = defineModel<any>("globalSearch");

const isCreatedDialogOpen = defineModel("isCreatedDialogOpen");
const isUpdatedDialogOpen = defineModel("isUpdatedDialogOpen");

const props = defineProps<DataTableProps>();

const sortMode = toRef(props, "sortMode", "splitted");

const transformFieldSorts = (fieldsSort: DynamicField[]) => {
  return fieldsSort.reduce((acc: any, field, index) => {
    const key = field.id;
    if (key) {
      acc[key] = field;
    }
    return acc;
  }, {});
};

const transformedFieldsSort = computed(() => transformFieldSorts(props.fieldsSort));

const rowSelection = ref<RowSelectionState>({});

const expandedState = ref<ExpandedState>({});

const canDeleteMultiple = computed(() => Object.keys(rowSelection.value).length > 1);

const featureStore = useFeatureStore();

const tableOptions = ref<TableOptionsWithReactiveData<any>>({
  get data() {
    return props.rows;
  },
  state: {
    get rowSelection() {
      return rowSelection.value;
    },
    get expanded() {
      return expandedState.value;
    },
  },
  onExpandedChange: (updateOrValue: any) => {
    expandedState.value =
      typeof updateOrValue === "function" ? updateOrValue(expandedState.value) : updateOrValue;
  },
  onRowSelectionChange: (updateOrValue: any) => {
    rowSelection.value =
      typeof updateOrValue === "function" ? updateOrValue(rowSelection.value) : updateOrValue;
  },
  columns: props.columns,
  columnResizeDirection: "ltr",
  columnResizeMode: "onChange",
  getRowCanExpand: () => true,
  getCoreRowModel: getCoreRowModel(),
  getExpandedRowModel: getExpandedRowModel(),
});

const table = useVueTable(tableOptions.value);

watch(
  () => props.columns,
  (newColumns) => {
    tableOptions.value.columns = newColumns;
    if (Object.keys(rowSelection.value).length > 0) {
      table.resetRowSelection();
    }
  },
);

const menu = ref();
const menuIndexFocused = ref();
const items = ref([
  {
    label: "ຈັດການ",
    items: [
      {
        action: "display",
        label: "ສະແດງເອກະສານ",
        icon: "fa-solid:search",
      },
      {
        action: "update",
        label: "ແກ້ໄຂ",
        icon: "fa-solid:edit",
      },
      {
        action: "delete",
        label: "ລົບ",
        icon: "fa-solid:trash",
      },
      /* ...(!props.disabledDeletingForever
        ? [
            {
              action: "delete forever",
              label: "Delete forver",
              icon: "fa-solid:trash",
            },
          ]
        : []), */
    ],
  },
]);

const activeRowIndex = ref();

const toggle = (event: any, index: number) => {
  activeRowIndex.value = index;
  menuIndexFocused.value = index;
  menu.value[index].toggle(event);
};

function handlePaginationChange(pageNumber: number) {
  emits("paginationChange", pageNumber);
}

function handlePageSelectionChange(pageNumber: number) {
  emits("pageSelectionChange", pageNumber);
}

/* handling reset popper */

const isResetPopperOpen = ref();

const resetPopperToggle = (event: any) => {
  isResetPopperOpen.value.toggle(event);
};

/* handling delete confirm dialog */
const deleteOneConfirm = useConfirm();
const deleteAllConfirm = useConfirm();
const deleteOneForeverConfirm = useConfirm();
const deleteAllForverConfirm = useConfirm();

const requireDeleteOneConfirmation = () => {
  deleteOneConfirm.require({
    group: "headless",
    header: "Are you sure?",
    message: "Please confirm to proceed.",
    accept: () => {
      emits("deleteOne", activeRowIndex.value);
    },
    reject: () => {
      /*  */
    },
  });
};

const requireDeleteAllConfirmation = () => {
  deleteAllConfirm.require({
    group: "headless",
    header: "Are you sure?",
    message: "Please confirm to proceed.",
    accept: () => {
      emits(
        "deleteAll",
        Object.keys(rowSelection.value).map((data) => parseInt(data)),
      );
    },
    reject: () => {
      /*  */
    },
  });
};

const requireDeleteOneForeverConfirmation = () => {
  deleteOneForeverConfirm.require({
    group: "headless",
    header: "Are you sure? (The item will be deleted forever)",
    message: "Please confirm to proceed.",
    accept: () => {
      emits("deleteOneForever", activeRowIndex.value);
    },
    reject: () => {
      /*  */
    },
  });
};

const requireDeleteAllForeverConfirmation = () => {
  deleteAllForverConfirm.require({
    group: "headless",
    header: "Are you sure? (The item will be deleted forever)",
    message: "Please confirm to proceed.",
    accept: () => {
      emits(
        "deleteAllForever",
        Object.keys(rowSelection.value).map((data) => parseInt(data)),
      );
    },
    reject: () => {
      /*  */
    },
  });
};

/* handling page numbers */
const selectedPageNumber = computed(() => {
  return props.numberOfRowPerPage;
});

const pageNumbers = ref([
  { name: 10, code: 10 },
  { name: props.numberOfRowPerPage, code: props.numberOfRowPerPage },
  { name: 50, code: 50 },
  { name: 100, code: 100 },
]);

/* handling actions */

const handleAction = (action: string) => {
  switch (action) {
    case "update":
      {
        emits("updatedFormOnUpdatingData", activeRowIndex.value);
        isUpdatedDialogOpen.value = true;
      }
      break;
    case "delete":
      {
        requireDeleteOneConfirmation();
      }
      break;
    case "delete forever":
      {
        requireDeleteOneForeverConfirmation();
      }
      break;
    default:
      emits("handleAction", { action, index: activeRowIndex.value });
  }
};

function handleFieldFilterChange(e: any) {
  emits("fieldFilterChange", e);
}

function handleFilterSubmit(e: any) {
  emits("filterSubmit", e);
}

function handleFieldSortChange(e: any) {
  emits("fieldSortChange", e);
}

function handleSortSubmit(e: any) {
  emits("sortSubmit", e);
}

function handleResetFilters() {
  isResetPopperOpen.value.hide();
  table.resetExpanded();
  table.resetColumnSizing();
  emits("resetFilters", true);
}

function handleCreatedDialogOpen() {
  isCreatedDialogOpen.value = true;
  emits("createdFormOnUpdatingData");
}

function handleCreatedFormFieldsChange(e: any) {
  emits("createdFormFieldsChange", e);
}

function handleCreatedFormFieldsSubmit(e: any) {
  emits("createdFormFieldsSubmit", e);
}

function handleUpdatedFormFieldsChange(e: any) {
  emits("updatedFormFieldsChange", e);
}

function handleUpdatedFormFieldsSubmit(e: any) {
  emits("updatedFormFieldsSubmit", e);
}

function handleCreatedFormOnHidden() {
  emits("createdFormOnHidden", true);
}

function handleUpdatedFormOnHidden() {
  emits("updatedFormOnHidden", true);
}

function handleGlobalSearchSubmit() {
  emits("globalSearchSubmit", true);
}

function handleOnInput(e: any) {
  emits("onInput", e);
}

function handleOnSearch(e: any) {
  emits("onSearch", e);
}

function handleExportXlsxTableData() {
  emits("exportXlsxTableData", true);
  addToast(message.exported, "success");
}

function checkChildRow(row: any, childTable: ChildTable): any[] {
  const nestedRowValue = getNestedValue(row, childTable.accessor);
  return childTable.type === "object"
    ? Object.values(nestedRowValue).length > 0
      ? [nestedRowValue]
      : []
    : nestedRowValue;
}

function handleSort(inputSortValue: string) {
  switch (inputSortValue) {
    case "asc":
      return "";
    case "desc":
      return "asc";
    default:
      return "desc";
  }
}
</script>

<template>
  <!-- reset phrase -->
  <Popover ref="isResetPopperOpen">
    <div class="w-[7rem] text-sm font-bold">
      <div class="title">Are you sure?</div>
      <Button
        size="small"
        class="mt-2 !p-[4px] w-auto !color-[var(--default-failed)]"
        severity="secondary"
        @click="handleResetFilters"
        >Confirm</Button
      >
    </div>
  </Popover>

  <!-- creating dialog phrase -->
  <Dialog
    @hide="handleCreatedFormOnHidden"
    v-model:visible="isCreatedDialogOpen"
    :style="{ width: `550px` }"
    :modal="true"
    class="headless-ui-shadow border border-solid border-[#c3c3c3]"
    :pt="{ pcCloseButton: { class: `bg-gray-400` } }"
    :closeButtonProps="{
      class: `!bg-gray-300 !border-gray-300 !w-[2rem] !h-[2rem] !hover:bg-gray-400 !hover:border-gray-400`,
    }"
    v-bind="{ ...(createForm?.dialog && { ...createForm.dialog }) }"
  >
    <template #closeicon>
      <Icon icon="fa-solid:times" :autofocus="false" />
    </template>
    <template #header>
      <div class="title font-bold text-lg">{{ createFormTitle }}</div>
      <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
        <div class="wrapper p-3 rounded-full bg-[#7A8191] flex st-shadow">
          <Icon
            icon="fa-solid:plus"
            height="none"
            :style="{ width: '24px', height: '24px', color: `white` }"
          />
        </div>
      </div>
    </template>
    <template #default>
      <DynamicForm
        :schema="createdFormSchema"
        :fieldList="createdFormFields"
        :group-field-list="createdFormGroupFields"
        @on-search="handleOnSearch"
        @on-input="handleOnInput"
        @input-change="handleCreatedFormFieldsChange"
        @submit="handleCreatedFormFieldsSubmit"
        :dynamicFormLayoutAttrs="{
          class: `grid grid-cols-2 gap-3 md-grid-cols-2 md:gap-x-3`,
          ...(createForm?.form && { ...createForm.form }),
        }"
      >
        <template #btn-submit>
          <Button label="Submit" type="submit" class="mt-3 w-full">
            <template v-if="isCreating">
              <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
            </template>
            <template v-else>Create</template>
          </Button>
        </template>
      </DynamicForm>
    </template>
  </Dialog>

  <!-- updating dialog phrase -->
  <Dialog
    @hide="handleUpdatedFormOnHidden"
    v-model:visible="isUpdatedDialogOpen"
    :style="{ width: `550px` }"
    :modal="true"
    class="headless-ui-shadow border border-solid border-[#c3c3c3]"
    :pt="{ pcCloseButton: { class: `bg-gray-400` } }"
    :closeButtonProps="{
      class: `!bg-gray-300 !border-gray-300 !w-[2rem] !h-[2rem] !hover:bg-gray-400 !hover:border-gray-400`,
    }"
    v-bind="{ ...(updateForm?.dialog && { ...updateForm.dialog }) }"
  >
    <template #closeicon>
      <Icon icon="fa-solid:times" :autofocus="false" />
    </template>
    <template #header>
      <div class="title font-bold text-lg">{{ updateFormTitle }}</div>
      <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
        <div class="wrapper p-3 rounded-full bg-[#7A8191] flex st-shadow">
          <Icon
            icon="fa-solid:edit"
            height="none"
            :style="{ width: '24px', height: '24px', color: `white` }"
          />
        </div>
      </div>
    </template>
    <template #default>
      <DynamicForm
        :schema="updatedFormSchema"
        :fieldList="updatedFormFields"
        :group-field-list="updatedFormGroupFields"
        @on-search="handleOnSearch"
        @on-input="handleOnInput"
        @input-change="handleUpdatedFormFieldsChange"
        @submit="handleUpdatedFormFieldsSubmit"
        :dynamicFormLayoutAttrs="{
          class: `grid grid-cols-2 gap-3 md-grid-cols-2 md:gap-3`,
          ...(updateForm?.form && { ...updateForm.form }),
        }"
      >
        <template #btn-submit>
          <Button label="Submit" type="submit" class="mt-3 w-full"
            ><template v-if="isUpdating">
              <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
            </template>
            <template v-else>Update</template></Button
          >
        </template>
      </DynamicForm>
    </template>
  </Dialog>

  <!-- handling delete confirm dialog -->
  <ConfirmDialog group="headless">
    <template #container="{ message, acceptCallback, rejectCallback }">
      <div class="flex flex-col items-center p-8 bg-surface-0 dark:bg-surface-900 rounded">
        <span class="font-bold text-2xl block mb-2 mt-6">{{ message.header }}</span>
        <div class="mb-0">{{ message.message }}</div>
        <div class="flex items-center gap-2 mt-6">
          <Button label="Delete" @click="acceptCallback" severity="danger"></Button>
          <Button label="Cancel" outlined @click="rejectCallback" severity="warn"></Button>
        </div>
      </div>
    </template>
  </ConfirmDialog>
  <div
    class="table-management-wrapper rounded-md border border-solid border-[#d8d8d8] overflow-auto grid"
    :id="id"
  >
    <div class="p-2 pb-0 bg-white">
      <InputGroup class="max-h-[40px] max-w-[500px]">
        <InputText
          placeholder="ຄົ້ນຫາ"
          v-model:model-value="globalSearch"
          @keyup.enter="handleGlobalSearchSubmit"
        />
        <InputGroupAddon
          class="!p-0 !bg-[#f7a10e] !min-w-[3.5rem] hover:!bg-[#e9970b] transition-all overflow-hidden"
        >
          <button
            class="flex w-full h-full items-center justify-center text-white bg-[#EEF2F6]"
            @click="handleGlobalSearchSubmit"
          >
            <Icon icon="fa-solid:search" class="text-black" />
          </button>
        </InputGroupAddon>
      </InputGroup>
      <div class="table-tools flex justify-between min-h-[40px] mt-4 bg-transparent">
        <div class="panel-left flex gap-x-1">
          <Button class="h-[35px]" @click="handleCreatedDialogOpen" v-if="!disabledCreating">
            <Icon icon="fa-solid:plus"></Icon>
            <span>ເພີ່ມຂໍ້ມູນ</span>
          </Button>
          <button
            class="h-[35px] px-2 bg-[#23794D] rounded-[6px] text-white transition-all hover:bg-[#1b5f3c]"
            v-bind="{
              ...(rowStatus === 'not found' && {
                style: {
                  cursor: 'not-allowed',
                  opacity: 0.4,
                },
              }),
              ...(rowStatus === 'found' && {
                onClick: () => handleExportXlsxTableData(),
              }),
            }"
          >
            <div class="flex justify-center items-center gap-x-1">
              <Icon icon="ri:file-excel-2-fill"></Icon>
              <span>ດາວໂຫລດຂໍ້ມູນ</span>
            </div>
          </button>
          <Button
            class="h-[35px]"
            size="small"
            severity="danger"
            v-if="canDeleteMultiple && !disabledDeleting"
            @click="requireDeleteAllConfirmation"
          >
            <Icon icon="fa-solid:trash"></Icon>
            <span>Delete</span>
          </Button>
          <Button
            class="h-[35px]"
            size="small"
            severity="danger"
            v-if="canDeleteMultiple && !disabledDeleting"
            @click="requireDeleteAllForeverConfirmation"
          >
            <Icon icon="fa-solid:trash"></Icon>
            <span>Delete forever</span>
          </Button>
        </div>
        <div class="panel-right flex gap-x-1">
          <VDropdown
            v-if="!disabledFilter"
            popperClass="filter-popper"
            strategy="fixed"
            placement="bottom-end"
            :flip="true"
            :shift="true"
            auto-boundary-max-size
          >
            <Button size="small" severity="info" class="h-[35px] text-[16px]">
              <Icon icon="fa-solid:filter"></Icon>
              <span>ຄົ້ນຫາຂໍ້ມູນ</span>
            </Button>
            <template #popper>
              <div class="w-[25rem] p-5 relative">
                <button
                  v-close-popper
                  class="close amazon-shadow flex p-1 rounded-full absolute right-0 top-0 mx-3 my-2 text-[var(--default-failed)]"
                >
                  <Icon icon="fa-solid:times" />
                </button>
                <span class="font-medium block mb-2">ຄົ້ນຫາຂໍ້ມູນ</span>
                <DynamicForm
                  :fieldList="fieldsFilter"
                  @input-change="handleFieldFilterChange"
                  @submit="handleFilterSubmit"
                  :dynamicFormLayoutAttrs="{
                    class: `grid grid-cols-2 gap-y-2 md-grid-cols-2 md:gap-2`,
                  }"
                >
                  <template #btn-submit>
                    <Button
                      label="Submit"
                      type="submit"
                      size="small"
                      class="mt-2 w-full !p-[0.5rem]"
                      >Find</Button
                    >
                  </template>
                </DynamicForm>
              </div>
            </template>
          </VDropdown>
          <VDropdown
            v-if="!disabledSort"
            popperClass="sort-popper"
            strategy="fixed"
            placement="bottom-end"
            :flip="true"
            :shift="true"
            auto-boundary-max-size
          >
            <Button size="small" severity="info" class="h-[35px]" v-if="sortMode === 'splitted'">
              <Icon icon="fa-solid:sort"></Icon>
              <span>Sort</span>
            </Button>
            <template #popper v-if="sortMode === 'splitted'">
              <div class="w-[20rem] p-5 max-h-[500px] overflow-auto relative">
                <button
                  v-close-popper
                  class="close amazon-shadow flex p-1 rounded-full absolute right-0 top-0 mx-3 my-2 text-[var(--default-failed)]"
                >
                  <Icon icon="fa-solid:times" />
                </button>
                <span class="font-medium block mb-2">ລຽງລຳດັບຂໍ້ມູນ</span>
                <DynamicForm
                  :fieldList="fieldsSort"
                  @input-change="handleFieldSortChange"
                  @submit="handleSortSubmit"
                  :dynamicFormLayoutAttrs="{
                    class: `grid grid-cols-1 gap-y-1 md-grid-cols-1 md:gap-1`,
                  }"
                >
                  <template #btn-submit>
                    <Button
                      label="Submit"
                      type="submit"
                      size="small"
                      class="mt-2 w-full !p-[0.5rem]"
                      >Execute</Button
                    >
                  </template>
                </DynamicForm>
              </div>
            </template>
          </VDropdown>
          <Button
            class="h-[35px] text-[16px]"
            size="small"
            severity="danger"
            @click="resetPopperToggle"
          >
            <Icon icon="fa:refresh"></Icon>
            <span>ລີເຊັດຂໍ້ມູນ</span>
          </Button>
        </div>
      </div>
    </div>
    <div class="customized-scrollbar table-layout overflow-auto relative">
      <table
        class="customized-scrollbar table data-table border-collapse whitespace-nowrap min-w-full"
        :style="{ width: `${table.getCenterTotalSize()}px !important` }"
      >
        <thead class="dynamic-table-thead bg-[#F2F4F7] st-shadow bg-white">
          <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
            <th
              v-for="(header, index) in headerGroup.headers"
              :key="header.id"
              :class="[header.id]"
            >
              <span
                class="flex items-center justify-between"
                v-if="
                  sortMode === 'attached' &&
                  header.column.getCanSort() &&
                  transformedFieldsSort[header.column.id]?.name
                "
              >
                <FlexRender
                  v-if="!header.isPlaceholder"
                  :render="
                    typeof header.column.columnDef.header === 'string'
                      ? $t(header.column.columnDef.header)
                      : header.column.columnDef.header
                  "
                  :props="header.getContext()"
                />
                <button
                  v-if="!disabledSort"
                  @click="
                    () => {
                      const finalizedFieldsSort: any = {};
                      Object.keys(transformedFieldsSort).forEach((key) => {
                        finalizedFieldsSort[transformedFieldsSort[key].name] =
                          transformedFieldsSort[key]?.value;
                      });
                      handleFieldSortChange({
                        name: transformedFieldsSort[header.column.id]?.name,
                        value: handleSort(transformedFieldsSort[header.column.id]?.value),
                      });
                      handleSortSubmit({
                        ...finalizedFieldsSort,
                        [transformedFieldsSort[header.column.id].name]:
                          transformedFieldsSort[header.column.id]?.value,
                      });
                    }
                  "
                  class="flex p-1.5 rounded-full transition-all hover:bg-[#dee1e5]"
                >
                  <template v-if="transformedFieldsSort[header.column.id]?.value === 'desc'">
                    <Icon icon="fa-solid:sort-alpha-up" />
                  </template>
                  <template v-if="transformedFieldsSort[header.column.id]?.value === 'asc'">
                    <Icon icon="fa-solid:sort-alpha-down" />
                  </template>
                  <template v-if="transformedFieldsSort[header.column.id]?.value === ''">
                    <Icon icon="fa-solid:sort-alpha-up" class="opacity-30" />
                  </template>
                </button>
              </span>
              <span v-else>
                <FlexRender
                  v-if="!header.isPlaceholder"
                  :render="
                    typeof header.column.columnDef.header === 'string'
                      ? $t(header.column.columnDef.header)
                      : header.column.columnDef.header
                  "
                  :props="header.getContext()"
                />
              </span>

              <!-- <pre>{{ typeof header.column.columnDef.header }}</pre> -->
              <div
                v-if="header.column.getCanResize()"
                :class="{ resizer: true, ltr: true, isResizing: header.column.getIsResizing() }"
                @dblclick="header.column.resetSize"
                @mousedown="header.getResizeHandler()?.($event)"
                @touchstart="header.getResizeHandler()?.($event)"
              ></div>
            </th>
            <th class="actions" v-if="!disabledAction">ຈັດການ</th>
          </tr>
        </thead>
        <tbody class="parent-tbody dynamic-table-tbody">
          <template v-if="rowStatus === 'loading' || featureStore.globalLoading">
            <tr>
              <td colspan="100">
                <Spinner01 />
              </td>
            </tr>
          </template>
          <template
            v-for="(row, index) in table.getRowModel().rows"
            :key="row.id"
            v-if="rowStatus === 'found' && !featureStore.globalLoading"
          >
            <tr
              :class="{
                'bg-[rgba(0,35,171,0.07)]': row.getIsSelected() || menuIndexFocused === index,
                'bg-[#ff8888] inner-border-red': !!row.original?.is_deleted,
                'parent-tr': true,
              }"
            >
              <td
                v-for="(cell, index) in row.getVisibleCells()"
                :key="cell.id"
                class="td-cell border-solid border-b border-[#d8d8d8] row"
                :class="[cell.column.id]"
                :style="{ width: `${cell.column.getSize()}px` }"
              >
                <div class="relative cell">
                  <template
                    v-if="
                      cell.getContext().getValue() &&
                      !cell.id.includes('image') &&
                      !cell.id.includes('file') &&
                      !cell.id.includes('is_')
                    "
                  >
                    <div class="grid cell-wrapper relative w-fit">
                      <span class="cell-tooltip"
                        ><FlexRender
                          class="!text-white !font-normal"
                          :render="cell.column.columnDef.cell"
                          :props="cell.getContext()"
                      /></span>
                      <span class="overflow-hidden text-ellipsis">
                        <FlexRender
                          :render="cell.column.columnDef.cell"
                          :props="cell.getContext()"
                        />
                      </span>
                    </div>
                  </template>
                  <template v-else>
                    <span class="overflow-hidden text-ellipsis">
                      <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                    </span>
                  </template>
                </div>
              </td>
              <td class="border-solid border-b border-[#d8d8d8] actions" v-if="!disabledAction">
                <div class="card flex justify-center relative">
                  <button
                    type="button"
                    @click="toggle($event, index)"
                    aria-haspopup="true"
                    aria-controls="overlay_menu"
                    class="flex rounded !text-gray-500 text-white p-1.5 transition-[color] hover:!text-gray-700"
                  >
                    <Icon icon="fa-solid:ellipsis-v" />
                  </button>
                  <Menu
                    ref="menu"
                    id="overlay_menu"
                    :model="items"
                    :popup="true"
                    @hide="menuIndexFocused = null"
                    :pt="{
                      submenuLabel: { class: `!p-0` },
                      list: { class: `!p-[12px]` },
                    }"
                  >
                    <template #submenuitem="{ item }">
                      <span class="font-medium block">{{ item.label }}</span>
                    </template>
                    <template #item="{ item, props }">
                      <button
                        class="flex items-center w-full transition-[background-color] hover:bg-gray-400 hover:text-white rounded"
                        v-bind="props.action"
                        @click="handleAction(item.action)"
                      >
                        <Icon :icon="item.icon || ''" />
                        <span>{{ item.label }}</span>
                      </button>
                    </template>
                  </Menu>
                </div>
              </td>
            </tr>
            <template v-if="childTables && childTables.length > 0">
              <tr>
                <td colspan="100" class="!h-0 !p-0">
                  <Transition name="child-table">
                    <div v-if="row.getIsExpanded()">
                      <div class="p-5 flex gap-5">
                        <div
                          class="wrapper"
                          v-for="(childTable, index) in childTables"
                          :key="index"
                          :class="{
                            ...(index !== 0 && { 'mt-0': true }),
                          }"
                        >
                          <table class="w-auto st-shadow rounded">
                            <thead class="!bg-transparent">
                              <tr>
                                <th
                                  colspan="100"
                                  class="rounded-t !bg-[var(--default-blue)] font-bold !h-[40px] !py-0 text-white"
                                >
                                  {{ _.capitalize(childTable.title) }}
                                </th>
                              </tr>
                              <tr class="![&>th]:py-0 ![&>th]:h-[35px]">
                                <th>No</th>
                                <th v-for="(column, index) in childTable.columns" :key="index">
                                  {{ _.capitalize(column) }}
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              <template v-if="checkChildRow(row.original, childTable).length > 0">
                                <tr
                                  v-for="(childRow, index) in checkChildRow(
                                    row.original,
                                    childTable,
                                  )"
                                  :key="index"
                                >
                                  <td>
                                    <span class="overflow-hidden text-ellipsis">
                                      <div class="cell-wrapper">
                                        <div class="cell-tooltip">
                                          {{ index + 1 }}
                                        </div>
                                      </div>
                                    </span>
                                  </td>
                                  <td v-for="(column, index) in childTable.columns" :key="index">
                                    <div class="grid">
                                      <span class="overflow-hidden text-ellipsis">
                                        <div class="cell-wrapper">
                                          <div class="cell-tooltip">
                                            {{ childRow[column] }}
                                          </div>
                                        </div>
                                      </span>
                                    </div>
                                  </td>
                                </tr>
                              </template>
                              <template v-else>
                                <tr>
                                  <td colspan="100">
                                    <DataNotFound />
                                  </td>
                                </tr>
                              </template>
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </Transition>
                </td>
              </tr>
            </template>
          </template>
          <template v-if="rowStatus === 'not found'">
            <tr>
              <td colspan="100">
                <DataNotFound />
              </td>
            </tr>
          </template>
        </tbody>
        <tfoot></tfoot>
      </table>
    </div>
    <div class="card flex p-2 h-[60px] border-solid border-t border-[#d8d8d8]">
      <div class="flex items-center font-bold">
        {{
          $t("displayRowTableDetails", {
            range:
              typeof selectedPageNumber === "string"
                ? `1-${totalCount}`
                : `1-${selectedPageNumber}`,
            total: totalCount,
          })
        }}
      </div>
      <div class="flex justify-end grow" v-if="totalCount">
        <EllipsisPagination
          :currentPage
          @on-page-change="handlePaginationChange"
          :totalPages="
            Math.ceil((totalCount ? parseInt(totalCount) : 0) / props.numberOfRowPerPage)
          "
        />
      </div>
      <div class="flex justify-end grow">
        <Select
          v-model="selectedPageNumber"
          @update:model-value="handlePageSelectionChange"
          :options="pageNumbers"
          style="width: 80px"
          optionLabel="name"
          optionValue="code"
          placehoder="page"
          :labelStyle="{ overflow: 'unset' }"
        />
      </div>
    </div>
  </div>
</template>

<style scoped>
.cell-tooltip {
  background-color: rgba(0, 0, 0, 0.8);
  color: white;
  padding: 5px 7px;
  border-radius: 4px;
  z-index: 8000;
  position: absolute;
  visibility: hidden;
  font-size: 0.8rem;
  top: -10px;
  left: 0;
  opacity: 0;
  transition: all 0.3s ease;
}

.td-cell:hover .cell-tooltip {
  visibility: visible;
  top: -35px;
  opacity: 1;
}

.cell-tooltip::before {
  position: absolute;
  content: "";
  width: 10px;
  height: 10px;
  background-color: rgba(0, 0, 0, 0.8);
  background-size: 1000%;
  background-position: center;
  left: 50%;
  transform: translateX(-50%) translateY(30%) rotate(45deg);
  bottom: 0%;
  transition-duration: 0.3s;
}

.cell-tooltip::after {
  content: "";
  position: absolute;
  display: block;
  width: 100%;
  left: 0;
  height: 20px;
}

.data-table {
  width: 100%;
  position: relative;
}

.data-table > thead {
  position: sticky;
  top: 0;
  z-index: 50;
}

.data-table thead {
  background-color: #f1f1f1;
  font-weight: 500;
  width: 100%;
}

.data-table tfoot {
  box-shadow:
    rgba(50, 50, 93, 0.25) 0px -2px 1px -1px,
    rgba(0, 0, 0, 0.3) 0px -1px 1px -1px;
  position: sticky;
  bottom: 0;
  background-color: white;
  z-index: 50;
  font-weight: 500;
}

th,
td {
  position: relative;
  vertical-align: middle;
  text-align: left;
  white-space: nowrap;
  text-overflow: ellipsis;
}

th:not(:first-child),
td:not(:first-child) {
  padding-left: 1.5rem;
  padding-right: 1.5rem;
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
  text-align: left;
}

th:first-of-type,
td:first-of-type {
  padding-left: 1rem;
  padding-right: 1rem;
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.table > thead > tr > th:first-of-type,
.table > tbody > tr > td:first-of-type {
  min-width: 0.5%;
}

.table > thead > tr > th:first-of-type,
.table > tbody > tr > td:first-of-type {
  padding-left: 1rem;
  padding-right: 1rem;
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}

.shadow-inner-top {
  box-shadow: inset 0 2px 8px -3px rgba(96, 96, 96, 0.5);
}

.table > thead > tr > th {
  vertical-align: middle;
}

.table > tbody > tr > td {
  vertical-align: middle;
}

.table th.update,
th.expand,
th.actions,
th.select,
th.delete,
th.no,
th.check {
  text-align: center !important;
  width: 0.5%;
  min-width: 0.5%;
}

th.select span {
  justify-content: center;
}

.table td.update,
td.expand,
td.actions,
th.select,
td.delete,
td.no,
td.profile_image_path,
td.check {
  padding: 0 1rem !important;
  text-align: center !important;
  width: 0.5%;
  min-width: 0.5%;
}

td.no {
  width: 80px !important;
  min-width: 80px !important;
}

td.no .cell {
  display: flex;
  justify-content: center;
}

td.no .cell-tooltip {
  left: 50%;
  transform: translate(-50%, 0%);
}

.table .parent-tbody .parent-tr {
  height: 60px !important;
}

.child-table-enter-active,
.child-table-leave-active {
  transition: all 0.2s ease;
  max-height: 500px;
}

.child-table-enter-from,
.child-table-leave-to {
  transition: all 0.2s ease;
  opacity: 0;
  max-height: 0px;
}

.flag_image_path > div,
[class~="image.profile_image_path"] > div {
  display: flex;
  justify-content: start;
  align-items: center;
}

.flag_image_path .p-image.p-component.p-image-preview {
  display: flex;
  justify-content: center;
  height: 30px;
  align-items: center;
}

[class~="image.profile_image_path"] .p-image.p-component.p-image-preview {
  display: flex;
  justify-content: center;
  height: 30px;
  align-items: center;
}

.resizer {
  position: absolute;
  top: 0;
  min-width: 2.5px;
  width: 2.5px;
  height: 100%;
  background: #949494;
  opacity: 0.5;
  cursor: col-resize;
  user-select: none;
  touch-action: none;
}

.resizer.ltr {
  right: 0;
}

.resizer.rtl {
  left: 0;
}

.resizer.isResizing {
  background: var(--default-blue);
  opacity: 1;
}

@media (hover: hover) {
  .resizer {
    opacity: 0;
  }

  *:hover > .resizer {
    opacity: 1;
  }
}
</style>
