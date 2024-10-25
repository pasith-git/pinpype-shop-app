<script setup lang="ts">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import type User from "@/interfaces/models/user.model";
import { useToast } from "@/lib/toast/useToast";
import type DataTableFilter from "@/types/dataTableFilter";
import { createColumnHelper, FlexRender, getCoreRowModel, getExpandedRowModel, useVueTable, type TableOptionsWithReactiveData } from "@tanstack/vue-table";
import _ from "lodash";
import Breadcrumb from "~/components/Breadcrumb.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import Tooltip from "~/components/tooltips/Tooltip.vue";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type Report from "~/interfaces/models/report.model";
import { ReviewType } from "~/interfaces/models/reviewType.model";

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>({
    limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountReportLoans = ref("");
const numberOfRowPerPage = ref(15);

const {
    data: reportLoanData,
    status,
    refresh: reportLoanRefresh,
} = useAsyncData(`reportLoanData:${dataTableFilters.value}`, () =>
    $ppFetch<Response<User[]>>(apiPath.report.loan, {
        query: dataTableFilters.value,
        onRequest() {
            rowStatus.value = "loading";
        },
        onResponse(context: any) {
            const xTotalLength = context.response.headers.get("X-total-length");
            totalCountReportLoans.value = xTotalLength !== "0" ? xTotalLength || "" : "";
            if (totalCountReportLoans.value) {
                rowStatus.value = "found";
            } else {
                rowStatus.value = "not found";
            }
        },
        onRefresh() {
            reportLoanRefresh();
        },
    }),
);

watch(dataTableFilters, () => {
    reportLoanRefresh();
});

const currentPage = ref(1);

const data = computed(() => {
    const result = (reportLoanData.value?.data || []).map((value, index) => {
        console.log(value.reported_loans);
        return {
            no: (index + 1 + ((currentPage.value - 1) * dataTableFilters.value.limit)).toString(),
            total_reported_loan_review: (value.reported_loans || []).filter(value => value.review_type === ReviewType.REVIEW).length || 0,
            total_reported_loan_print: (value.reported_loans || []).filter(value => value.review_type === ReviewType.PRINT).length || 0,
            ...value
        }
    });
    return result;
});


const { data: loanProgressTypeSelectors } = useAsyncData(`loanProgressTypeSelectors`, () =>
    $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.selector, {
        ignoreResponseError: true,
        method: "get",
    }),
);

const sortloanProgressTypes = (loanProgressTypeList: LoanProgressType[]) => {
    return loanProgressTypeList.sort((a, b) => {
        if (a.order_number !== b.order_number) {
            return a.order_number - b.order_number;
        } else {
            return a.id - b.id;
        }
    });
}

const menuIndexFocused = ref();

const columnHelper = createColumnHelper<Report>();

const mainReportLoanColumns = [
    columnHelper.accessor("no", {
        enableResizing: false,
        id: "no",
        cell: (info) => info.getValue(),
        header: () => "No",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("username", {
        id: "username",
        cell: (info) => info.getValue(),
        header: () => "Username",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("total_reported_loan_review", {
        id: "total_reported_loan_review",
        cell: (info) => info.getValue(),
        header: () => "Review",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("total_reported_loan_print", {
        id: "total_reported_loan_print",
        cell: (info) => info.getValue(),
        header: () => "Print",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("readable_percent", {
        id: "readable_percent",
        cell: (info) => info.getValue(),
        header: () => "Percent",
        footer: (props) => props.column.id,
    }),
    ...(sortloanProgressTypes(loanProgressTypeSelectors.value?.data || []).map(lpt => {
        return columnHelper.accessor(lpt.name, {
            id: lpt.name,
            cell: (info) => info.getValue(),
            header: () => _.capitalize(lpt.name),
            footer: (props) => props.column.id,
        })
    }))

];

const reportLoanColumns = ref([...mainReportLoanColumns]);

const tableOptions = ref<TableOptionsWithReactiveData<any>>({
    get data() {
        return data.value || [];
    },
    columns: reportLoanColumns.value,
    columnResizeDirection: "ltr",
    columnResizeMode: "onChange",
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
});

const table = useVueTable(tableOptions.value);

const breadcrumbList = ref(generateBreadcrumb([
    { name: "home", url: "/management/home", onlyIcon: "ic:baseline-home" },
    { name: "reports", url: "/reports" }]
))

</script>
<template>
    <PreLoad>
        <div class="management-breadcrumb mb-4">
            <Breadcrumb :breadcrumbList />
        </div>
        <div v-if="rowStatus === 'loading'" class="mt-2 min-h-[500px] flex items-center justify-center">
            <Spinner01 />
        </div>
        <div class="my-tasks-approval-lists overflow-auto grid" v-if="rowStatus !== 'loading' && rowStatus === 'found'">
            <div class="customized-scrollbar table-layout overflow-auto">

                <table class="customized-scrollbar table data-table border-collapse whitespace-nowrap min-w-full"
                    :style="{ width: `${table.getCenterTotalSize()}px !important` }">
                    <thead class="dynamic-table-thead bg-[#F2F4F7] st-shadow bg-white">
                        <tr v-for="headerGroup in table.getHeaderGroups()" :key="headerGroup.id">
                            <th v-for="header in headerGroup.headers" :key="header.id" :class="[header.id]">
                                <FlexRender v-if="!header.isPlaceholder" :render="header.column.columnDef.header"
                                    :props="header.getContext()" />
                                <div v-if="header.column.getCanResize()"
                                    :class="{ resizer: true, ltr: true, isResizing: header.column.getIsResizing() }"
                                    @dblclick="header.column.resetSize" @mousedown="header.getResizeHandler()?.($event)"
                                    @touchstart="header.getResizeHandler()?.($event)"></div>
                            </th>
                        </tr>
                    </thead>
                    <tbody class="dynamic-table-tbody">
                        <!-- <template v-if="rowStatus === 'loading'">
                        <tr>
                            <td colspan="100">
                                <Spinner01 />
                            </td>
                        </tr>
                    </template> -->
                        <template v-for="(row, index) in table.getRowModel().rows" :key="row.id"
                            v-if="rowStatus === 'found'">
                            <tr :class="{
                                'bg-[rgba(0,35,171,0.07)]': row.getIsSelected() || menuIndexFocused === index,
                            }">
                                <td v-for="cell in row.getVisibleCells()" :key="cell.id"
                                    class="border-solid border-b border-[#d8d8d8] row" :class="[cell.column.id]"
                                    :style="{ width: `${cell.column.getSize()}px` }">
                                    <div class="relative">
                                        <template
                                            v-if="cell.getContext().getValue() && !cell.id.includes('image') && !cell.id.includes('icon')">
                                            <Tooltip :content="cell.getContext().getValue()?.toString() || ''"
                                                theme="customized">
                                                <span class="overflow-hidden text-ellipsis">
                                                    <FlexRender :render="cell.column.columnDef.cell"
                                                        :props="cell.getContext()" />
                                                </span>
                                            </Tooltip>
                                        </template>
                                        <template v-else>
                                            <span class="overflow-hidden text-ellipsis">
                                                <FlexRender :render="cell.column.columnDef.cell"
                                                    :props="cell.getContext()" />
                                            </span>
                                        </template>
                                    </div>
                                </td>
                            </tr>
                        </template>
                    </tbody>
                    <tfoot>
                    </tfoot>
                </table>
            </div>
        </div>
    </PreLoad>
</template>

<style scoped>
.data-table {
    width: 100%;
    position: relative;
}

.data-table>thead {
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
    overflow: hidden;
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

.table>thead>tr>th:first-of-type,
.table>tbody>tr>td:first-of-type {
    min-width: 0.5%;
}

.table>thead>tr>th:first-of-type,
.table>tbody>tr>td:first-of-type {
    padding-left: 1rem;
    padding-right: 1rem;
    padding-top: 0.75rem;
    padding-bottom: 0.75rem;
}

.shadow-inner-top {
    box-shadow: inset 0 2px 8px -3px rgba(96, 96, 96, 0.5);
}

.table>thead>tr>th {
    vertical-align: middle;
}

.table>tbody>tr>td {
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

/* th[class~="image.profile_image_path"], td[class~="image.profile_image_path"]{
  max-width: 50px;
  padding: 0 !important;
} */

.table td.update,
td.expand,
td.actions,
th.select,
td.delete,
td.no,
td.icon,
td.check {
    padding: 0 1rem !important;
    text-align: center !important;
    width: 0.5%;
    min-width: 0.5%;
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

.flag_image_path>div,
[class~="image.profile_image_path"]>div {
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

    *:hover>.resizer {
        opacity: 1;
    }
}
</style>