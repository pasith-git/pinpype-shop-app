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
import type Currency from "~/interfaces/models/currency.model";
import type Loan from "~/interfaces/models/loan.model";
import type LoanDepartment from "~/interfaces/models/loanDepartment.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type { ReportCurrency, ReportLoan } from "~/interfaces/models/report.model";
import { ReviewType } from "~/interfaces/models/reviewType.model";
import type { DynamicField } from "~/types/field";
import dayjs from "@/helpers/dayjs.helper";
import { dateStr } from "~/constants/feature.constant";
import DataNotFound from "~/components/DataNotFound.vue";

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>({
    exclude_fields: ["loan_approvals"],
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountLoanDepartments = ref("");
const numberOfRowPerPage = ref(15);

const {
    data: loanData,
    status,
    refresh: reportLoanDeparmentRefresh,
} = useAsyncData(`reportLoanData:${dataTableFilters.value}`, () =>
    $ppFetch<Response<ReportLoan[]>>(apiPath.loan.getAll, {
        query: dataTableFilters.value,
        onRequest() {
            rowStatus.value = "loading";
        },
        onResponse(context: any) {
            const xTotalLength = context.response.headers.get("X-total-length");
            totalCountLoanDepartments.value = xTotalLength !== "0" ? xTotalLength || "" : "";
            if (totalCountLoanDepartments.value) {
                rowStatus.value = "found";
            } else {
                rowStatus.value = "not found";
            }
        },
        onRefresh() {
            reportLoanDeparmentRefresh();
        },
    }),
);

watch(dataTableFilters, () => {
    reportLoanDeparmentRefresh();
});

const currentPage = ref(1);

const { data: reportLoanDepartmentData } = useAsyncData(`loanData`, () =>
    $ppFetch<Response<LoanDepartment[]>>(apiPath.loanDepartment.getAll, {

        ignoreResponseError: true,
        method: "get",
    })
);

const { data: currencyData } = useAsyncData(`currencyData`, () =>
    $ppFetch<Response<ReportCurrency[]>>(apiPath.currency.getAll, {
        ignoreResponseError: true,
        method: "get",
    })
);

const mutatedCurrencyData = computed(() => {
    return currencyData.value?.data.map(value => {
        return {
            readable_total_currency: `readable | ${_.capitalize("total amount loan")} | (${_.toUpper(value.code)})`,
            total_currency: `${_.capitalize("total amount loan")} | (${_.toUpper(value.code)})`,
            ...value,
        }
    })
})



const data = computed(() => {
    const result: ReportLoan[] = (reportLoanDepartmentData.value?.data || []).map((value, index) => {
        const loanByDepartment = loanData.value?.data.filter(loan => loan.loan_department_id === value.id);
        const totalLoan = loanByDepartment?.length || 0;

        const currencyData = (mutatedCurrencyData.value || []).reduce((acc, item) => {
            acc[item.total_currency] = 0;
            acc[item.readable_total_currency] = "";
            return acc;
        }, {} as Record<string, any>);

        (mutatedCurrencyData.value || []).forEach(currency => {
            const amount = loanByDepartment?.find(lbd => lbd.currency_id === currency.id)?.loan_amount || 0;
            currencyData[currency.total_currency] = amount;
            currencyData[currency.readable_total_currency] = formatNumber(amount);
        })

        return {
            no: (index + 1 + ((currentPage.value - 1))).toString(),
            readable_loan_deparment_name_with_code: `${value.name} - ${value.code}`,
            total_loan: totalLoan,
            ...value,
            ...currencyData,
        }
    });

    const lastResult = result[result.length - 1];
    const totalCurrencyData = (mutatedCurrencyData.value || []).reduce((acc, item) => {
        const amount = result.reduce((sum, value) => sum + value[item.total_currency] || 0, 0)
        acc[item.total_currency] = amount;
        acc[item.readable_total_currency] = formatNumber(amount);
        return acc;
    }, {} as Record<string, any>);

    if (typeof lastResult !== "undefined") {
        result.push({
            ...lastResult,
            readable_loan_deparment_name_with_code: "total",
            no: "",
            ...totalCurrencyData,
        });
    }

    return result;
});


const menuIndexFocused = ref();

const columnHelper = createColumnHelper<ReportLoan>();

const mainLoanColumns = [
    columnHelper.accessor("no", {
        enableResizing: false,
        id: "no",
        cell: (info) => info.getValue(),
        header: () => "No",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("readable_loan_deparment_name_with_code", {
        id: "readable_loan_deparment_name_with_code",
        cell: (info) => info.getValue(),
        header: () => "Loan department",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("total_loan", {
        id: "total_loan",
        cell: (info) => info.getValue(),
        header: () => "Total loan",
        footer: (props) => props.column.id,
    }),
];

const tableOptions = reactive<TableOptions<any>>({
    get data() {
        return data.value || [];
    },
    get columns() {
        return [...mainLoanColumns, ...(mutatedCurrencyData.value || []).map(c => {
            return columnHelper.accessor(c.readable_total_currency, {
                id: c.readable_total_currency,
                cell: (info) => info.getValue(),
                header: () => {
                    const [_, title, code] = c.readable_total_currency.split("|");
                    const titleNode = h("span", title);
                    const codeNode = h("span", { class: 'font-bold', innerHTML: code });
                    return h("span", [titleNode, codeNode]);
                },
                footer: (props) => props.column.id,
            })
        })]
    },
    columnResizeDirection: "ltr",
    columnResizeMode: "onChange",
    getRowCanExpand: () => true,
    getCoreRowModel: getCoreRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
})

const table = useVueTable(tableOptions);

const loanDateBetweenFieldFilter = ref<DynamicField>({
    name: "filter_between_by_loan_date",
    type: "date",
    label: "Filter loan date (between)",
    value: "",
    disableLabel: true,
    fieldControllerAttributes: {
        class: "col-span-full",
    },
    inputAttributes: {
        showTime: true,
        selectionMode: "range",
        placeholder: "Filter loan date (between)",
        class: "h-[40px] w-[350px]",
    },
});

function handleSearchFormFieldsChange(e: any) {
    switch (e.name) {
        case "filter_between_by_loan_date": {
            loanDateBetweenFieldFilter.value.value = e.value;
        }
    }
}

function handleGlobalSearchSubmit() {
    const loanDateBetweenFieldFilterValue = loanDateBetweenFieldFilter.value.value;
    if (!loanDateBetweenFieldFilterValue) {
        loanDateBetweenFieldFilter.value.errorMessage = "Required";
        return;
    }

    if (loanDateBetweenFieldFilterValue.length === 2) {
        if (!dayjs(loanDateBetweenFieldFilterValue[0]).isValid() || !dayjs(loanDateBetweenFieldFilterValue[1]).isValid()) {
            loanDateBetweenFieldFilter.value.errorMessage = "Invalid date";
            return;
        }
    } else {
        loanDateBetweenFieldFilter.value.errorMessage = undefined
    }
    const userLoanCreatedAtBetween =
        loanDateBetweenFieldFilterValue &&
            loanDateBetweenFieldFilterValue.length === 2
            ? [
                dayjs
                    .utc(loanDateBetweenFieldFilterValue[0])
                    .second(0)
                    .format(dateStr.dbDatetime),
                dayjs
                    .utc(loanDateBetweenFieldFilterValue[1])
                    .second(59)
                    .format(dateStr.dbDatetime),
            ].join(", ")
            : "";


    const dataTableFiltersCurrent = {
        ...dataTableFilters.value,
        ...(loanDateBetweenFieldFilterValue && {
            filter_date_time_between_by_created_at: userLoanCreatedAtBetween,
        }),
    };

    dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent) as any;
}

function clearSearch() {
    loanDateBetweenFieldFilter.value.value = "";
    loanDateBetweenFieldFilter.value.errorMessage = undefined;
    dataTableFilters.value = removeObjectKeysWithFalsyValues({
        ...dataTableFilters.value,
        filter_date_time_between_by_created_at: "",
    })
}

function handleExportXlxsLoan() {
    exportTableToExcel("loan")
}


</script>
<template>
    <div class="my-tasks-approval-lists overflow-auto grid">
        <div class="search-ul flex items-center gap-x-2">
            <DynamicForm :fieldList="[loanDateBetweenFieldFilter]" @input-change="handleSearchFormFieldsChange"
                class="mt-0">
            </DynamicForm>
            <Button class="h-[40px] w-[70px]" size="small" severity="danger" @click="clearSearch">
                <span>Clear</span>
            </Button>
            <Button size="small" severity="info" class="h-[40px] w-[70px]" @click="handleGlobalSearchSubmit">
                <span>Search</span>
            </Button>
            <button class="h-[40px] w-[70px] bg-[#23794D] rounded-[6px] text-white transition-all hover:bg-[#1b5f3c]"
                v-bind="{
                    ...(rowStatus === 'not found' && {
                        style: {
                            cursor: 'not-allowed',
                            opacity: 0.4,
                        }
                    }),
                    ...(rowStatus === 'not found' && {
                        onClick: () => handleExportXlxsLoan()
                    }),
                }">
                <span>Excel</span>
            </button>
        </div>
        <div class="spacing mt-4"></div>
        <div class="customized-scrollbar table-layout overflow-auto">

            <table class="customized-scrollbar table data-table border-collapse whitespace-nowrap min-w-full" id="loan"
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
                                        ...(index === data.length - 1 && {
                                            ...(cell.getContext().getValue() === 'total' ? {
                                                colspan: 2,
                                            } : { class: 'highlight' }),
                                            style: {
                                                fontWeight: 'bold',
                                                textAlign: 'center',
                                                textTransform: 'capitalize',
                                            }
                                        }),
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