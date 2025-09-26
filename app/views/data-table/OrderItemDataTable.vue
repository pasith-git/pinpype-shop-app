<script setup lang="tsx">
import {
  createColumnHelper,
  FlexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useVueTable,
  type ExpandedState,
  type RowSelectionState,
  type TableOptionsWithReactiveData,
} from "@tanstack/vue-table";
import { ref } from "vue";
import DataNotFound from "~/components/DataNotFound.vue";
import Null from "~/components/feature/Null.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import type { OrderItem } from "~/interfaces/models/order.model";
import type Role from "~/interfaces/models/role.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";

type OrderDetailTableProps = {
  rowStatus: RowStatus;
  rows: any[];
};

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const feature = storeToRefs(featureStore);

const preAuth = storeToRefs(preAuthStore);

const props = defineProps<OrderDetailTableProps>();

const rowSelection = ref<RowSelectionState>({});

const expandedState = ref<ExpandedState>({});

const columnHelper = createColumnHelper<OrderItem>();

const mainColumns = [
  columnHelper.accessor((row, i) => i + 1, {
    enableResizing: false,
    id: "no",
    cell: (info) => h("div", { class: "align-center" }, info.getValue()),
    header: () => "No",
    footer: (props) => props.column.id,
  }),

  columnHelper.accessor((row) => row.product.base_product.name, {
    id: "name",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Name",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => row.quantity.toLocaleString(), {
    id: "quantity",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Quantity",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor((row) => `${formatNumber(row.price)} ${featureStore.currencySymbol}`, {
    id: "price",
    cell: (info) => info.getValue() || h(Null),
    header: () => "Price",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor(
    (row) => `${formatNumber(row.quantity * row.price)} ${featureStore.currencySymbol}`,
    {
      id: "total_price",
      cell: (info) => info.getValue() || h(Null),
      header: () => "Total price",
      footer: (props) => props.column.id,
    },
  ),
];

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
  columns: mainColumns,
  columnResizeDirection: "ltr",
  columnResizeMode: "onChange",
  getRowCanExpand: () => true,
  getCoreRowModel: getCoreRowModel(),
  getExpandedRowModel: getExpandedRowModel(),
});

const table = useVueTable(tableOptions.value);
</script>
<template>
  <div
    class="min-w-[500px] nested-user-role-table max-h-[300px] overflow-auto border-solid data-table rounded-md amazon-shadow h-fit"
  >
    <table class="w-auto rounded-md table overflow-auto data-table">
      <thead class="dynamic-table-thead bg-[#F2F4F7] bg-white">
        <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
          <th v-for="(header, index) in headerGroup.headers" :key="header.id" :class="[header.id]">
            <span>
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

            <!-- <pre>{{ typeof header.column.columnDef.header }}</pre> -->
            <div
              v-if="header.column.getCanResize()"
              :class="{ resizer: true, ltr: true, isResizing: header.column.getIsResizing() }"
              @dblclick="header.column.resetSize"
              @mousedown="header.getResizeHandler()?.($event)"
              @touchstart="header.getResizeHandler()?.($event)"
            ></div>
          </th>
        </tr>
      </thead>
      <tbody class="parent-tbody dynamic-table-tbody">
        <template
          v-for="(row, index) in table.getRowModel().rows"
          :key="row.id"
          v-if="rowStatus === 'found' && !featureStore.globalLoading"
        >
          <!-- Main row -->
          <tr
            :class="{
              'bg-[rgba(0,35,171,0.07)]': row.getIsSelected(),
              'bg-[#ff8888] inner-border-red': !!row.original?.is_deleted,
              'parent-tr': true,
            }"
          >
            <td
              v-for="(cell, index) in row.getVisibleCells()"
              :key="cell.id"
              class="td-cell row align-top"
              :class="[cell.column.id]"
              :style="{ width: `${cell.column.getSize()}px` }"
            >
              <div class="grid cell-wrapper relative">
                <div
                  class="grid cell-wrapper relative"
                  v-ptooltip="{
                    ariaId: 'cell',
                    computeTransformOrigin: true,
                    popperTriggers: ['hover'],
                    content: cell.getValue(),
                    placement: 'top',
                  }"
                >
                  <span class="overflow-hidden text-ellipsis">
                    <FlexRender :render="cell.column.columnDef.cell" :props="cell.getContext()" />
                  </span>
                </div>
              </div>
            </td>
          </tr>

          <!-- Extra options detail row -->
          <tr v-if="row.original?.order_item_extra_options?.length">
            <td :colspan="row.getVisibleCells().length" class="bg-gray-50 p-0">
              <table class="w-full border border-gray-200 rounded overflow-hidden amazon-shadow">
                <thead>
                  <tr class="bg-green-500">
                    <th class="px-1 py-0.5 border">No</th>
                    <th class="px-1 py-0.5 border">Name</th>
                    <th class="px-1 py-0.5 border">Qty</th>
                    <th class="px-1 py-0.5 border">Price</th>
                    <th class="px-1 py-0.5 border">Total price</th>
                  </tr>
                </thead>
                <tbody>
                  <tr
                    v-for="(extra, eIndex) in row.original.order_item_extra_options"
                    :key="extra.id"
                    class="border-t"
                  >
                    <td class="px-1 py-0.5 border text-center">{{ eIndex + 1 }}</td>
                    <td class="px-1 py-0.5 border">{{ extra.product_extra_option?.name }}</td>
                    <td class="px-1 py-0.5 border text-center">
                      {{ extra.quantity.toLocaleString() }}
                    </td>
                    <td class="px-1 py-0.5 border text-right">
                      {{ formatNumber(extra.price) }} {{ featureStore.currencySymbol }}
                    </td>
                    <td class="px-1 py-0.5 border text-right">
                      {{ formatNumber(extra.price * extra.quantity) }}
                      {{ featureStore.currencySymbol }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </div>
</template>
<style scoped>
.td-cell:hover .cell-tooltip {
  visibility: visible;
  bottom: 35px;
  opacity: 1;
}

.data-table {
  position: relative;
}

.data-table > thead {
  position: sticky;
  top: 0;
  z-index: 50;
}

.data-table thead {
  background-color: var(--default-blue);
  color: white;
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
