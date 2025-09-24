<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import {
  FlexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useVueTable,
  type ColumnDef,
  type ExpandedState,
  type RowSelectionState,
  type TableOptionsWithReactiveData,
} from "@tanstack/vue-table";
import { useVirtualizer } from "@tanstack/vue-virtual";
import { useFullscreen } from "@vueuse/core";
import Badge from "primevue/badge";
import Button from "primevue/button";
import ConfirmDialog from "primevue/confirmdialog";
import Dialog from "primevue/dialog";
import Divider from "primevue/divider";
import Drawer from "primevue/drawer";
import InputText from "primevue/inputtext";
import Menu from "primevue/menu";
import Popover from "primevue/popover";
import Select from "primevue/select";
import { useConfirm } from "primevue/useconfirm";
import { computed, ref, TransitionGroup } from "vue";
import createWorker from "~/workers/worker?worker";
import message from "~/constants/message.constant";
import { useFeatureStore } from "~/store/feature";
import type { DynamicField } from "~/types/field";
import DynamicForm from "../form/DynamicForm.vue";
import Idle from "../Idle.vue";
import Spinner01 from "../loaders/Spinner01.vue";
import EllipsisPagination from "../pagination/EllipsisPagination.vue";
import { useSideBarStore } from "~/store/sidebar";

export type RowStatus = "idle" | "loading" | "not found" | "found";

type DataTableProps = {
  sortMode?: string;
  id?: string;
  columns: ColumnDef<any, any>[];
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
  disabledAction?: boolean;
  disabledFilter?: boolean;
  disabledSort?: boolean;
  disabledFullScreenDataTable?: boolean;
  addSavingSuccessModification?: boolean;
  addDisplayingModification?: boolean;
  disabledCreating?: boolean;
  disabledUpdating?: boolean;
  disabledExporting?: boolean;
  disabledSearchGlobal?: boolean;
  disabledDeletingForever?: boolean;
  disabledDeleting?: boolean;
  enabledOrigExporting?: boolean;
  isCreating?: boolean;
  isUpdating?: boolean;
  filterDialog?: any;
  columnCount?: number;
  //
  drawerSelectionVisible?: boolean;
  enableDrawerSelection?: boolean;
};

const { addToast } = useToast();

const storeSideBar = useSideBarStore();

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
  "exportXlsxOrigTableData",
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

const data = ref<any>([]);
const activeData = ref<any>();

const transformedFieldsSort = computed(() => transformFieldSorts(props.fieldsSort));

const rowSelection = ref<RowSelectionState>({});

const rowSelectionKeys = computed(() => {
  return Object.keys(rowSelection.value);
});

const expandedState = ref<ExpandedState>({});

const canDeleteMultiple = computed(() => Object.keys(rowSelection.value).length > 1);

const featureStore = useFeatureStore();

let worker: Worker | null = null;
let rowWorker: Worker | null = null;

onMounted(() => {
  worker = new createWorker();
  if (worker) {
    worker.onmessage = (e) => {
      rowSelection.value = JSON.parse(e.data);
    };
  }
  rowWorker = new createWorker();
  if (rowWorker) {
    rowWorker.onmessage = (e) => {
      data.value = JSON.parse(e.data);
    };
  }
  watch(
    () => props.rows,
    (v) => {
      setTimeout(() => {
        if (rowWorker) {
          rowWorker.postMessage(JSON.stringify(v));
        }
      }, 100);
    },
    { immediate: true, deep: true },
  );
});

const tableOptions = ref<TableOptionsWithReactiveData<any>>({
  enableRowSelection: true,
  get data() {
    return data.value;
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
    if (worker) {
      worker.postMessage(
        JSON.stringify(
          typeof updateOrValue === "function" ? updateOrValue(rowSelection.value) : updateOrValue,
        ),
      );
    }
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
const menu2 = ref();
const menuIndexFocused = ref();
const items = computed(() => {
  return [
    {
      label: "Manage",
      items: [
        ...(!props.disabledUpdating
          ? [
              {
                action: "update",
                label: "Edit",
                icon: "fa-solid:edit",
              },
            ]
          : []),
        ...(activeData.value?.can_delete_row
          ? [
              {
                action: "delete",
                label: "Delete",
                icon: "fa-solid:trash",
              },
            ]
          : []),
      ],
    },
  ];
});

const activeRowIndex = ref();

const toggle = async (event: any, index: number) => {
  activeData.value = rows.value?.[index]?.original;
  activeRowIndex.value = index;
  menuIndexFocused.value = index;
  menu.value.toggle(event);
};

const onHidingMenu = () => {
  menuIndexFocused.value = null;
};

function handlePaginationChange(pageNumber: number) {
  emits("paginationChange", pageNumber);
}

function handlePageSelectionChange(pageNumber: number) {
  rowVirtualizer.value.scrollToIndex(0);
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
    message: "ຢືນຢັນດຳເນີນການ.",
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
    message: "ຢືນຢັນດຳເນີນການ.",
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
    message: "ຢືນຢັນດຳເນີນການ.",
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
    message: "ຢືນຢັນດຳເນີນການ.",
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
const selectedPageNumber = ref(props.numberOfRowPerPage);

const pageNumbers = computed(() => [
  { name: "10", code: 10 },
  { name: "50", code: 50 },
  { name: "100", code: 100 },
  { name: "ALL", code: 1000 },
]);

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
  selectedPageNumber.value = 10;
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
  if (props.rowStatus === "idle") return;
  emits("globalSearchSubmit", true);
}

function handleGlobalSearchOnInput(e: any) {
  if (props.rowStatus === "idle") return;
  globalSearch.value = e.target?.value || "";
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

function handleExportOrigXlsxTableData() {
  emits("exportXlsxOrigTableData", true);
  addToast(message.exported, "success");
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

const fullScreenRef = ref<HTMLElement | null>(null);
const tableToolRef = ref<HTMLElement | null>(null);
const { isFullscreen, enter, exit, toggle: fullScreenToggle } = useFullscreen(fullScreenRef);
const isNotAtTop = ref(false);
const isAtBottom = ref(false);

/* const calculateWidth = () => {
  if (fullScreenRef.value && tableToolRef.value) {
  }
};

onMounted(() => {
  calculateWidth();
  window.addEventListener("resize", calculateWidth);
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", calculateWidth);
}); */

function onScroll() {
  const el = fullScreenRef.value;
  if (!el) return;
  const scrollTop = el.scrollTop;
  const scrollHeight = el.scrollHeight;
  const clientHeight = el.clientHeight;

  isNotAtTop.value = scrollTop > 0;
  isAtBottom.value = scrollTop + clientHeight >= scrollHeight;
}

onMounted(() => {
  fullScreenRef.value?.addEventListener("scroll", onScroll);
});

const rows = computed(() => table.getRowModel().rows);

const rowVirtualizerOptions = computed(() => ({
  count: rows.value.length,
  estimateSize: () => 33,
  getScrollElement: () => fullScreenRef.value,
  overscan: 5,
}));

const rowVirtualizer = useVirtualizer(rowVirtualizerOptions);

const virtualRows = computed(() => rowVirtualizer.value.getVirtualItems());
const totalSize = computed(() => rowVirtualizer.value.getTotalSize());

const measureElement: any = (el?: Element) => {
  if (!el) {
    return;
  }

  rowVirtualizer.value.measureElement(el);

  return undefined;
};

const drawerSelectionVisible = ref(false);

const handleRowSelection = (index: number) => {
  rowSelection.value[`${index}`] = true;
};

watch(
  () => rowSelectionKeys.value,
  (v) => {
    if (drawerSelectionVisible.value && v.length === 0) {
      drawerSelectionVisible.value = false;
    }
  },
);

defineExpose({
  handleRowSelection,
  rowSelection,
  table,
});

const scrollToFirst = () => {
  rowVirtualizer.value.scrollToIndex(0);
};

const scrollToLast = () => {
  const headerHeight = 100;

  // Scroll to last row, then manually adjust scroll position
  rowVirtualizer.value.scrollToIndex(props.rows.length - 1, { align: "end" });

  setTimeout(() => {
    if (fullScreenRef.value) {
      fullScreenRef.value.scrollTop += headerHeight;
    }
  }, 10);
};

const windowSize = useWindowSize();

const initScreenWidth = window.innerWidth;

const tdCellSizeByHeader = computed(() => (headerSize: number) => {
  const ratio = headerSize / initScreenWidth;
  const newColumnSize = windowSize.width.value * ratio;
  return `${newColumnSize + (props.columnCount || 0) + (isFullscreen.value ? (headerSize + 150) / 2 : 0)}px`;
});

const helpOp = ref();

const toggleHelpOP = (event) => {
  helpOp.value.toggle(event);
};

async function handleCopy(text: string) {
  addToast("Copy to clipboard", "success");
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
}
</script>

<template>
  <Drawer
    :dismissable="false"
    :modal="false"
    v-model:visible="drawerSelectionVisible"
    :header="`ລາຍການທີ່ເລືອກ`"
    v-if="enableDrawerSelection"
    position="right"
    class="!w-[30rem]"
  >
    <div class="drawer-selection-content">
      <slot name="drawer-selection-content"> </slot>
    </div>
  </Drawer>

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
          <Button label="Submit" type="submit" class="mt-3 w-full h-[40px]">
            <template v-if="isCreating">
              <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
            </template>
            <template v-else>ບັນທຶກ</template>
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
          <Button
            label="Submit"
            type="submit"
            class="mt-3 w-full h-[40px]"
            v-if="!props.disabledUpdating"
            ><template v-if="isUpdating">
              <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
            </template>
            <template v-else>ບັນທຶກ</template></Button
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
        <div class="flex items-center gap-2 mt-6">
          <Button label="Delete" @click="acceptCallback" severity="danger"></Button>
          <Button label="Cancel" outlined @click="rejectCallback" severity="warn"></Button>
        </div>
      </div>
    </template>
  </ConfirmDialog>

  <Menu
    ref="menu"
    :id="`overlay_1_menu`"
    @hide="onHidingMenu"
    :model="items"
    :popup="true"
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
        class="flex items-center w-full hover:bg-gray-400 hover:text-white rounded"
        v-bind="props.action"
        @click="handleAction(item.action)"
      >
        <Icon :icon="item.icon || ''" />
        <span>{{ item.label }}</span>
      </button>
    </template>
  </Menu>

  <div
    class="overflow-auto grid customized-scrollbar relative rounded-md border border-solid border-[#d8d8d8] mb-1"
  >
    <div class="p-2 pb-0 bg-white table-tool-layout" ref="tableToolRef">
      <slot name="panel-under-global-search"></slot>
      <div
        class="table-tools flex justify-between min-h-[40px] bg-transparent"
        :class="{ 'mt-4': !props.disabledSearchGlobal }"
      >
        <div class="panel-left-header flex gap-x-1">
          <Button
            class="h-[35px] !whitespace-nowrap"
            @click="handleCreatedDialogOpen"
            v-if="!disabledCreating"
          >
            <Icon icon="fa-solid:plus"></Icon>
            <span>Add</span>
          </Button>
          <button
            v-if="props.enabledOrigExporting"
            class="mb-2 h-[35px] px-2 bg-[#23794D] rounded-[6px] text-white transition-all hover:bg-[#1b5f3c] whitespace-nowrap"
            v-bind="{
              ...((rowStatus === 'loading' || rows.length === 0) && {
                style: {
                  cursor: 'not-allowed',
                  opacity: 0.4,
                },
              }),
              ...(rows.length > 0 && {
                onClick: () => handleExportOrigXlsxTableData(),
              }),
            }"
          >
            <div class="flex justify-center items-center gap-x-1">
              <Icon icon="ri:file-excel-2-fill"></Icon>
              <span>Download All items</span>
            </div>
          </button>
          <button
            v-if="!props.disabledExporting"
            class="h-[35px] px-2 bg-[#23794D] rounded-[6px] text-white transition-all hover:bg-[#1b5f3c] whitespace-nowrap mr-2"
            v-bind="{
              ...((rowStatus === 'loading' || rows.length === 0) && {
                style: {
                  cursor: 'not-allowed',
                  opacity: 0.4,
                },
              }),
              ...(rows.length > 0 && {
                onClick: () => handleExportXlsxTableData(),
              }),
            }"
          >
            <div class="flex justify-center items-center gap-x-1">
              <Icon icon="ri:file-excel-2-fill"></Icon>
              <span>Download Displayed items</span>
            </div>
          </button>

          <Button
            class="h-[35px] mr-2"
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
            v-if="canDeleteMultiple && !disabledDeleting && !disabledDeletingForever"
            @click="requireDeleteAllForeverConfirmation"
          >
            <Icon icon="fa-solid:trash"></Icon>
            <span>Delete forever</span>
          </Button>
          <button class="flex justify-center items-center mb-2 mr-2" @click="toggleHelpOP">
            <Icon
              class="text-blue-400"
              icon="material-symbols:help"
              height="none"
              :style="{ width: '27px', height: '27px' }"
            ></Icon>
          </button>
          <Popover ref="helpOp">
            <div class="w-fit font-bold p-2 mr-4">
              Tip:
              <button class="kb-btn text-black flex items-end">
                Shift +
                <Icon
                  icon="streamline-flex:left-click-solid"
                  height="none"
                  :style="{ width: '16px', height: '16px' }"
                ></Icon>
              </button>
              to select multiple items
            </div>
            <div class="w-fit font-bold p-2 mr-4">
              Tip:
              <button class="kb-btn text-black flex items-end">
                Double +
                <Icon
                  icon="streamline-flex:left-click-solid"
                  height="none"
                  :style="{ width: '16px', height: '16px' }"
                ></Icon>
              </button>
              to copy to clipboard
            </div>
          </Popover>
          <slot name="panel-left-header"></slot>
        </div>
        <div class="panel-right flex items-end gap-x-1 mb-2">
          <InputGroup class="max-h-[35px] !w-[400px]" v-if="!disabledSearchGlobal">
            <InputText
              placeholder="ຄົ້ນຫາ"
              v-model:model-value="globalSearch"
              @keyup.enter="handleGlobalSearchSubmit"
              @input="handleGlobalSearchOnInput"
              :disabled="props.rowStatus === 'idle'"
            />
            <InputGroupAddon
              class="!p-0 !bg-[#f7a10e] !min-w-[3.5rem] hover:!bg-[#e9970b] transition-all overflow-hidden"
            >
              <button
                class="flex w-full h-full items-center justify-center text-white bg-[#EEF2F6]"
                @click="handleGlobalSearchSubmit"
                :class="{ 'cursor-not-allowed': props.rowStatus === 'idle' }"
              >
                <Icon icon="fa-solid:search" class="text-black" />
              </button>
            </InputGroupAddon>
          </InputGroup>
          <VDropdown
            :disabled="props.rowStatus === 'idle'"
            v-if="!disabledFilter"
            popperClass="filter-popper"
            strategy="fixed"
            placement="bottom-end"
            :flip="true"
            :shift="true"
            auto-boundary-max-size
          >
            <Button
              size="small"
              severity="info"
              class="h-[35px] !text-[16px] shrink-0 !whitespace-nowrap"
              v-bind="{
                ...(props.rowStatus === 'idle' && {
                  style: {
                    cursor: 'not-allowed',
                    opacity: 0.4,
                  },
                }),
              }"
            >
              <Icon icon="fa-solid:filter"></Icon>
              <span>Search</span>
            </Button>
            <template #popper>
              <div
                class="w-[25rem] p-5 relative amazon-shadow bg-white rounded-md"
                v-bind="props.filterDialog?.attributes"
              >
                <button
                  v-close-popper
                  class="close flex p-1 rounded-full absolute right-0 top-0 mx-3 my-2 text-[var(--default-failed)]"
                >
                  <Icon icon="fa-solid:times" />
                </button>
                <span class="font-medium block mb-2">Search</span>
                <DynamicForm
                  :fieldList="fieldsFilter"
                  @input-change="handleFieldFilterChange"
                  @submit="handleFilterSubmit"
                  :dynamicFormLayoutAttrs="{
                    class: `grid grid-cols-2 gap-y-2 md-grid-cols-2 md:gap-2`,
                    ...(props.filterDialog?.dynamicFormLayoutAttrs || {}),
                  }"
                >
                  <template #btn-submit>
                    <Button
                      label="Submit"
                      type="submit"
                      size="small"
                      class="mt-2 w-full !p-[0.5rem]"
                      >ຄົ້ນຫາ</Button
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
              <span>ລຽງຂໍ້ມູນ</span>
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
                      >ລຽງຂໍ້ມູນ</Button
                    >
                  </template>
                </DynamicForm>
              </div>
            </template>
          </VDropdown>

          <Button
            class="h-[35px] !text-[16px] shrink-0"
            size="small"
            severity="danger"
            @click="resetPopperToggle"
          >
            <Icon icon="fa:refresh"></Icon>
            <span>refresh</span>
          </Button>
          <Button
            v-if="!disabledFullScreenDataTable"
            class="h-[35px] !text-[16px] shrink-0"
            size="small"
            severity="secondary"
            @click="fullScreenToggle"
          >
            <Icon icon="icons8:resize-four-directions"></Icon>
            <span>Resize (full screen)</span>
          </Button>
        </div>
      </div>

      <div class="table-tools-2 flex gap-x-2">
        <Button
          v-if="props.enableDrawerSelection && rowSelectionKeys.length > 0"
          size="small"
          severity="info"
          @click="drawerSelectionVisible = !drawerSelectionVisible"
          class="mb-2 !h-[35px] !text-[16px]"
        >
          <Icon icon="pajamas:marquee-selection"></Icon>
          <span>Show Selected Only</span>
          <Badge :value="rowSelectionKeys.length" severity="danger"></Badge>
        </Button>
      </div>
      <template v-if="$slots['panel-tools-3']">
        <Divider />
        <div class="mb-2 flex">
          <slot name="panel-tools-3"></slot>
        </div>
      </template>
    </div>
    <div class="overflow-auto relative">
      <button
        v-if="props.rows.length > 0 && !isAtBottom"
        @click="scrollToLast"
        class="absolute right-7 top-1/5 p-1 z-2 bg-white rounded-full flex justify-center items-center st-shadow border-gray-600 hover:scale-125 transition-all"
        :style="{ width: '40px', height: '40px' }"
      >
        <Icon icon="gg:push-down" />
      </button>
      <button
        v-if="isNotAtTop"
        @click="scrollToFirst"
        class="absolute right-7 bottom-1/5 p-1 z-2 bg-white rounded-full flex justify-center items-center st-shadow border-gray-600 hover:scale-125 transition-all"
        :style="{ width: '40px', height: '40px' }"
      >
        <Icon icon="gg:push-up" />
      </button>
      <div
        class="table-management-wrapper overflow-auto bg-white border-b-0 customized-scrollbar relative"
        ref="fullScreenRef"
        :style="{
          height: '530px',
        }"
        :id="id"
      >
        <template v-if="rowStatus === 'loading' || featureStore.globalLoading">
          <div class="absolute left-1/2 translate-x-1/2 top-1/3">
            <Spinner01 />
          </div>
        </template>
        <template v-if="rowStatus === 'idle'">
          <div class="absolute left-1/2 translate-x-1/2 top-1/3">
            <Idle />
          </div>
        </template>
        <template v-if="rowStatus === 'not found'">
          <div class="absolute left-1/2 translate-x-1/2 top-1/3">
            <DataNotFound />
          </div>
        </template>
        <div
          class="table-layout customized-scrollbar"
          :style="{
            position: 'relative',
            backgroundColor: 'white',
            height: `${rowVirtualizer.getTotalSize()}px`,
          }"
        >
          <div
            class="dynamic-table bg-[#F2F4F7] bg-white"
            :style="{
              display: 'inline-block',
              position: 'sticky',
              top: 0,
              zIndex: 1,
            }"
          >
            <div
              v-for="headerGroup in table.getHeaderGroups()"
              :key="headerGroup.id"
              class="parent-tr thead st-shadow"
              :style="{
                display: 'flex',
                height: '60px',
              }"
            >
              <div class="actions td-cell" v-if="!disabledAction && !isFullscreen">Actions</div>
              <template v-for="(header, index) in headerGroup.headers" :key="header.id">
                <div
                  :class="[header.id, `td-cell`]"
                  class="flex items-center justify-between truncate w-full"
                  v-if="
                    sortMode === 'attached' &&
                    header.column.getCanSort() &&
                    transformedFieldsSort[header.column.id]?.name
                  "
                  :style="{
                    width: tdCellSizeByHeader(header.column.getSize()),
                  }"
                >
                  <span class="truncate">
                    <FlexRender
                      v-if="!header.isPlaceholder"
                      :render="
                        typeof header.column.columnDef.header === 'string'
                          ? header.column.columnDef.header
                          : header.column.columnDef.header
                      "
                      :props="header.getContext()"
                    />
                  </span>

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
                  <div
                    v-if="header.column.getCanResize()"
                    :class="{
                      resizer: true,
                      ltr: true,
                      isResizing: header.column.getIsResizing(),
                    }"
                    @dblclick="header.column.resetSize"
                    @mousedown="header.getResizeHandler()?.($event)"
                    @touchstart="header.getResizeHandler()?.($event)"
                  ></div>
                </div>
                <div
                  class="truncate w-full"
                  v-else
                  :class="[header.id, `td-cell`]"
                  :style="{
                    width: tdCellSizeByHeader(header.column.getSize()),
                  }"
                >
                  <FlexRender
                    v-if="!header.isPlaceholder"
                    :render="
                      typeof header.column.columnDef.header === 'string'
                        ? header.column.columnDef.header
                        : header.column.columnDef.header
                    "
                    :props="header.getContext()"
                  />
                  <div
                    v-if="header.column.getCanResize()"
                    :class="{
                      resizer: true,
                      ltr: true,
                      isResizing: header.column.getIsResizing(),
                    }"
                    @dblclick="header.column.resetSize"
                    @mousedown="header.getResizeHandler()?.($event)"
                    @touchstart="header.getResizeHandler()?.($event)"
                  ></div>
                </div>

                <!-- <pre>{{ typeof header.column.columnDef.header }}</pre> -->
              </template>
              <div class="right-actions td-cell w-auto" v-if="!disabledAction && !isFullscreen">
                Actions
              </div>
            </div>
          </div>
          <div
            class="customized-scrollbar table data-table border-collapse whitespace-nowrap table-fixed relative"
            :class="{ 'mb-[60px]': isFullscreen }"
          >
            <div class="parent-tbody dynamic-table-tbody relative">
              <template v-if="rowStatus === 'found' && !featureStore.globalLoading">
                <TransitionGroup name="tbody-fade">
                  <div
                    :data-index="vr.index"
                    v-for="vr in virtualRows"
                    :ref="measureElement"
                    :key="rows[vr.index]?.id"
                    :style="{
                      position: 'absolute',
                      transform: `translateY(${vr.start}px)`,
                    }"
                    :class="{
                      'bg-[rgba(0,35,171,0.07)]':
                        rows[vr.index]?.getIsSelected() || menuIndexFocused === vr.index,
                      'bg-[#ff8888] inner-border-red': !!rows[vr.index]?.original?.is_unactive,
                      'parent-tr': true,
                    }"
                  >
                    <div class="flex items-center">
                      <div class="actions td-cell" v-if="!disabledAction && !isFullscreen">
                        <div class="card flex justify-center relative">
                          <button
                            type="button"
                            @click="toggle($event, vr.index)"
                            aria-haspopup="true"
                            aria-controls="overlay_menu"
                            class="flex rounded !text-gray-500 text-white p-1.5 transition-[color] hover:!text-gray-700"
                          >
                            <Icon icon="fa-solid:ellipsis-v" />
                          </button>
                        </div>
                      </div>
                      <div
                        v-for="(cell, index) in rows[vr.index]?.getVisibleCells()"
                        :key="cell.id"
                        class="td-cell row relative"
                        :class="[cell.column.id]"
                        :style="{
                          width: tdCellSizeByHeader(cell.column.getSize()),
                        }"
                      >
                        <div class="relative cell">
                          <template
                            v-if="
                              cell.getContext().getValue() &&
                              cell.getContext().getValue() !== 'UN404' &&
                              !cell.id.includes('image') &&
                              !cell.id.includes('is_')
                            "
                          >
                            <div
                              @dblclick="handleCopy(String(cell.getValue() || 'null'))"
                              id="data-table-cell"
                              class="grid cell-wrapper relative"
                              v-ptooltip="{
                                ariaId: 'cell',
                                computeTransformOrigin: true,
                                popperTriggers: ['hover'],
                                content: cell.getValue(),
                                placement: 'top',
                              }"
                            >
                              <span class="overflow-hidden text-ellipsis content">
                                <FlexRender
                                  :render="cell.column.columnDef.cell"
                                  :props="cell.getContext()"
                                />
                              </span>
                            </div>
                          </template>
                          <template v-else>
                            <span class="overflow-hidden text-ellipsis content">
                              <FlexRender
                                :render="cell.column.columnDef.cell"
                                :props="cell.getContext()"
                              />
                            </span>
                          </template>
                        </div>
                        <div
                          v-if="cell.column.getIsResizing()"
                          :class="{
                            resizer: true,
                            ltr: true,
                            isResizing: cell.column.getIsResizing(),
                          }"
                        ></div>
                      </div>
                      <div class="right-actions td-cell" v-if="!disabledAction && !isFullscreen">
                        <div class="card flex justify-center relative">
                          <button
                            type="button"
                            @click="toggle($event, vr.index)"
                            aria-haspopup="true"
                            aria-controls="overlay_menu"
                            class="flex rounded !text-gray-500 text-white p-1.5 transition-[color] hover:!text-gray-700"
                          >
                            <Icon icon="fa-solid:ellipsis-v" />
                          </button>
                        </div>
                      </div>
                    </div>
                    <div v-if="$slots['childTable']">
                      <div>
                        <Transition name="child-table">
                          <div v-if="rows[vr.index]?.getIsExpanded()">
                            <div class="p-5 flex gap-5">
                              <slot name="childTable" :index="vr.index"></slot>
                            </div>
                          </div>
                        </Transition>
                      </div>
                    </div>
                  </div>
                </TransitionGroup>
              </template>
            </div>
          </div>
          <div
            class="flex justify-between items-center fixed w-full px-2 bg-white bottom-0"
            v-if="rowStatus === 'found' && isFullscreen"
          >
            <div>
              <div class="flex items-center font-bold">
                {{
                  selectedPageNumber === 1000
                    ? `Showing ${Number(rows.length)} rows (total ${totalCount} rows)`
                    : `Showing 1–${selectedPageNumber} of ${Number(rows.length)} rows (total ${totalCount} rows)`
                }}
              </div>
            </div>
            <EllipsisPagination
              :currentPage
              @on-page-change="handlePaginationChange"
              :totalPages="
                Math.ceil((totalCount ? parseInt(totalCount) : 0) / props.numberOfRowPerPage)
              "
            />
            <Select
              v-model="selectedPageNumber"
              @update:model-value="handlePageSelectionChange"
              :options="pageNumbers"
              style="width: 80px"
              optionLabel="name"
              optionValue="code"
              placehoder="page"
              :labelStyle="{ overflow: 'unset' }"
              :append-to="'self'"
            />
          </div>
        </div>
      </div>
    </div>
    <div
      class="card min-h-[65px] h-[65px] flex p-2 bg-white rounded-b-md overflow-auto whitespace-nowrap items-center border-t border-solid border-[#c3c3c3]"
    >
      <div class="flex items-center font-bold">
        {{
          selectedPageNumber === 1000
            ? `Showing ${Number(rows.length)} rows (total ${totalCount} rows)`
            : `Showing 1–${selectedPageNumber} of ${Number(rows.length)} rows (total ${totalCount} rows)`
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
.td-cell:hover .cell-tooltip {
  visibility: visible;
  bottom: 35px;
  opacity: 1;
}
.data-table {
  width: 100%;
  position: relative;
}

.data-table > thead {
  position: sticky;
  top: 0;
  z-index: 100;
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

.shadow-inner-top {
  box-shadow: inset 0 2px 8px -3px rgba(96, 96, 96, 0.5);
}

.td-cell {
  display: flex;
  align-items: center;
  padding: 1rem;
  min-width: 150px !important;
}

.td-cell.no {
  width: 120px !important;
  min-width: 120px !important;
}

.td-cell.is_active {
  justify-content: center;
}

.td-cell.is_active,
.td-cell.actions,
.td-cell.right-actions,
.td-cell.view_raw_data,
.td-cell.select,
.td-cell.invite_user,
.td-cell.remove_user,
.td-cell.print_bill,
.td-cell.expand {
  width: 80px !important;
  min-width: 80px !important;
}

.td-cell.view_raw_data,
.td-cell.get_shop_link {
  justify-content: center;
  align-items: center;
}

.td-cell.view_raw_data .content {
  display: flex;
}

.td-cell {
  height: 60px;
}

.parent-tr {
  align-items: center;
}

.parent-tr.thead .td-cell {
  position: relative;
  background-color: #f1f1f1;
}

.parent-tbody .td-cell {
  border-bottom: 1px solid #d8d8d8;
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
  height: calc(100% + 2px);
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

.tbody-fade-enter-active,
.tbody-fade-leave-active {
  transition: all 0.1s ease;
}
.tbody-fade-enter-from,
.tbody-fade-leave-to {
  opacity: 0;
  transform: translateY(10px);
}

.kb-btn {
  --key-text-color: #969faf;
  --docsearch-key-shadow:
    inset 0 -2px 0 0 #cdcde6, inset 0 0 1px 1px #fff, 0 1px 2px 1px rgba(30, 35, 90, 0.4);
  --docsearch-key-gradient: linear-gradient(-225deg, #d5dbe4, #f8f8f8);
  border: none;
  background: var(--docsearch-key-gradient);
  border-radius: 3px;
  box-shadow: var(--docsearch-key-shadow);
  color: var(--key-text-color);
  height: 2.2em;
  text-align: center;
  padding: 0.5em;
  margin: 0 0.5em;
  display: inline-block;
  font-weight: bold;
  font-size: 1em;
  min-width: 1em;
  line-height: 1em;
  user-select: none;
}
</style>
