<script setup lang="ts">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import type DataTableFilter from "@/types/dataTableFilter";
import { createColumnHelper, FlexRender, getCoreRowModel, getExpandedRowModel, useVueTable, type TableOptions, type TableOptionsWithReactiveData } from "@tanstack/vue-table";
import _ from "lodash";
import Button from "primevue/button";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import Tooltip from "~/components/tooltips/Tooltip.vue";
import type Loan from "~/interfaces/models/loan.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type { ReportUserLoan } from "~/interfaces/models/report.model";
import { ReviewType } from "~/interfaces/models/reviewType.model";
import type { DynamicField } from "~/types/field";
import dayjs from "@/helpers/dayjs.helper";
import { dateStr } from "~/constants/feature.constant";
import DataNotFound from "~/components/DataNotFound.vue";
import messageConstant from "~/constants/message.constant";
import message from "~/constants/message.constant";

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>();

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountReportLoans = ref("");
const numberOfRowPerPage = ref(15);

const {
    data: reportUserLoanData,
    status,
    refresh: reportLoanRefresh,
} = useAsyncData(`reportUserLoanData:${dataTableFilters.value}`, () =>
    $ppFetch<Response<ReportUserLoan[]>>(apiPath.report.userLoan, {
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

const { data: loanProgressTypeSelectors } = useAsyncData(`loanProgressTypeSelectors`, () =>
    $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.selector, {
        ignoreResponseError: true,
        method: "get",
    })
);




const data = computed(() => {
    const result: ReportUserLoan[] = (reportUserLoanData.value?.data || []).map((value, index) => {

        const totalsMap = (loanProgressTypeSelectors.value?.data || []).reduce((acc, item) => {
            acc[item.name] = 0;
            return acc;
        }, {} as Record<string, any>);

        const reportedLoans: Loan[] = value.reported_loans || [];

        reportedLoans.forEach(reported_loan => {
            reported_loan.loan_approvals?.forEach(loanApproval => {
                totalsMap[loanApproval.loan_progress_type.name] = (totalsMap[loanApproval.loan_progress_type.name] || 0) + 1;
            })
        });

        const completedAmount = Object.values(totalsMap).reduce((sum, amount) => sum + amount, 0);

        const totalAmount = reportedLoans.length * Object.values(totalsMap).length

        const totalPercentLoanProgresses = completedAmount > 0 ? (completedAmount / totalAmount) * 100 : 0;

        return {
            no: (index + 1 + ((currentPage.value - 1))).toString(),
            total_reported_loan_review: (value.reported_loans || []).filter(value => value.review_type === ReviewType.REVIEW).length || 0,
            total_reported_loan_print: (value.reported_loans || []).filter(value => value.review_type === ReviewType.PRINT).length || 0,
            ...value,
            percent: totalPercentLoanProgresses,
            readable_percent: `${totalPercentLoanProgresses} %`,
            ...totalsMap,
        }
    });
    const lastResult = result[result.length - 1];

    const totalReportedLoanReview = result.reduce((sum, value) => sum + (value?.total_reported_loan_review || 0), 0);
    const totalReportedLoanPrint = result.reduce((sum, value) => sum + (value?.total_reported_loan_print || 0), 0);
    const percent = result.reduce((sum, value) => sum + (value.percent || 0), 0);

    const totalsMap = (loanProgressTypeSelectors.value?.data || []).reduce((acc, item) => {
        acc[item.name] = result.reduce((sum, value) => sum + value[item.name] || 0, 0);
        return acc;
    }, {} as Record<string, any>);

    if (typeof lastResult !== "undefined") {
        result.push({
            ...lastResult,
            username: "total",
            no: "",
            total_reported_loan_review: totalReportedLoanReview,
            total_reported_loan_print: totalReportedLoanPrint,
            percent: percent,
            readable_percent: `${percent} %`,
            ...totalsMap,
        });
    }
    return result;
});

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

const columnHelper = createColumnHelper<ReportUserLoan>();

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
        id: "readable_percent highlight",
        cell: (info) => info.getValue(),
        header: () => "Percent",
        footer: (props) => props.column.id,
    }),
];

const tableOptions = reactive<TableOptions<any>>({
    get data() {
        return data.value || [];
    },
    get columns() {
        return [...mainReportLoanColumns, ...(sortloanProgressTypes(loanProgressTypeSelectors.value?.data || []).map(lpt => {
            return columnHelper.accessor(lpt.name, {
                id: `${lpt.name} highlight`,
                cell: (info) => info.getValue(),
                header: () => _.capitalize(lpt.name),
                footer: (props) => props.column.id,
            })
        }))]
    },
    columnResizeDirection: "ltr",
    columnResizeMode: "onChange",
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
})

const table = useVueTable(tableOptions);

const userLoanDateBetweenFieldFilter = ref<DynamicField>({
    name: "filter_between_by_user_loan_date",
    type: "date",
    label: "Filter user loan date (between)",
    value: "",
    disableLabel: true,
    fieldControllerAttributes: {
        class: "col-span-full",
    },
    inputAttributes: {
        showTime: true,
        selectionMode: "range",
        placeholder: "Filter user loan date (between)",
        class: "h-[40px] w-[350px]",
    },
});

function handleSearchFormFieldsChange(e: any) {
    switch (e.name) {
        case "filter_between_by_user_loan_date": {
            userLoanDateBetweenFieldFilter.value.value = e.value;
        }
    }
}

function handleGlobalSearchSubmit() {
    const userLoanDateBetweenFieldFilterValue = userLoanDateBetweenFieldFilter.value.value;
    if (!userLoanDateBetweenFieldFilterValue) {
        userLoanDateBetweenFieldFilter.value.errorMessage = "Required";
        return;
    }

    if (userLoanDateBetweenFieldFilterValue.length === 2) {
        if (!dayjs(userLoanDateBetweenFieldFilterValue[0]).isValid() || !dayjs(userLoanDateBetweenFieldFilterValue[1]).isValid()) {
            userLoanDateBetweenFieldFilter.value.errorMessage = "Invalid date";
            return;
        }
    } else {
        userLoanDateBetweenFieldFilter.value.errorMessage = undefined
    }
    const userLoanCreatedAtBetween =
        userLoanDateBetweenFieldFilterValue &&
            userLoanDateBetweenFieldFilterValue.length === 2
            ? [
                dayjs
                    .utc(userLoanDateBetweenFieldFilterValue[0])
                    .second(0)
                    .format(dateStr.dbDatetime),
                dayjs
                    .utc(userLoanDateBetweenFieldFilterValue[1])
                    .second(59)
                    .format(dateStr.dbDatetime),
            ].join(", ")
            : "";


    const dataTableFiltersCurrent = {
        ...dataTableFilters.value,
        ...(userLoanDateBetweenFieldFilterValue && {
            filter_date_time_between_by_loan_created_at: userLoanCreatedAtBetween,
        }),
    };

    dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent) as any;
}

function clearSearch() {
    userLoanDateBetweenFieldFilter.value.value = "";
    userLoanDateBetweenFieldFilter.value.errorMessage = undefined;
    dataTableFilters.value = removeObjectKeysWithFalsyValues({
        ...dataTableFilters.value,
        filter_date_time_between_by_loan_created_at: "",
    })
}

function handleExportXlsxUserLoan() {
    exportTableToExcelFromJson(data.value);
    addToast(message.exported, "success");
}


</script>
<template>
    <div class="my-tasks-approval-lists overflow-auto grid">
        <div class="search-ul flex items-center gap-x-2">
            <DynamicForm :fieldList="[userLoanDateBetweenFieldFilter]" @input-change="handleSearchFormFieldsChange"
                class="mt-0">
            </DynamicForm>
            <div class="flex gap-x-2 h-full">
                <Button class="h-[40px] w-[70px]" size="small" severity="danger" @click="clearSearch">
                    <span>Clear</span>
                </Button>
                <Button size="small" severity="info" class="h-[40px] w-[70px]" @click="handleGlobalSearchSubmit">
                    <span>Search</span>
                </Button>
                <button
                    class="h-[40px] w-[70px] bg-[#23794D] rounded-[6px] text-white transition-all hover:bg-[#1b5f3c]"
                    v-bind="{
                        ...(rowStatus === 'not found' && {
                            style: {
                                cursor: 'not-allowed',
                                opacity: 0.4,
                            }
                        }),
                        ...(rowStatus === 'found' && {
                            onClick: () => handleExportXlsxUserLoan()
                        }),
                    }">
                    <span>Excel</span>
                </button>
            </div>

        </div>

        <div class="spacing mt-4"></div>
        <div class="customized-scrollbar table-layout overflow-auto">

            <table class="customized-scrollbar table data-table border-collapse whitespace-nowrap min-w-full"
                id="table-user-loan" :style="{ width: `${table.getCenterTotalSize()}px !important` }">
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
                    <template v-if="rowStatus === 'loading'">
                        <tr>
                            <td colspan="100">
                                <Spinner01 />
                            </td>
                        </tr>
                    </template>
                    <template v-for="(row, index) in table.getRowModel().rows" :key="row.id"
                        v-if="rowStatus === 'found'">
                        <tr :class="{
                            'bg-[rgba(0,35,171,0.07)]': row.getIsSelected() || menuIndexFocused === index,
                        }">
                            <template v-for="cell in row.getVisibleCells()" :key="cell.id">
                                <td v-if="!(index === data.length - 1 && cell.column.id === 'no')"
                                    class="border-solid border-b border-[#d8d8d8] row" :class="[cell.column.id]" v-bind="{
                                        ...(index === data.length - 1 && cell.getContext().getValue() === 'total' && {
                                            colspan: 2,
                                            style: {
                                                textTransform: 'capitalize',
                                                fontWeight: 'bold',
                                                textAlign: 'center',
                                            }
                                        })
                                    }" :style="{ width: `${cell.column.getSize()}px` }">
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
                            </template>

                        </tr>
                    </template>
                    <template v-if="rowStatus === 'not found'">
                        <tr>
                            <td colspan="100">
                                <DataNotFound />
                            </td>
                        </tr>
                    </template>
                </tbody>
                <tfoot>
                </tfoot>
            </table>
        </div>
    </div>
</template>

<style scoped>
.data-table {
    width: 100%;
    position: relative;
}

.data-table td {
    border: 1px solid rgb(126, 126, 126);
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

tr:last-child td.highlight {
    background-color: rgb(60, 252, 99);
    font-weight: bold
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