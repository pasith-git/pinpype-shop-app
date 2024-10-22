<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type LoanApproval from "@/interfaces/models/loanApproval.model";
import { LoanApprovalStatus } from "@/interfaces/models/loanApproval.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createdLoanApprovalSchema, updatedLoanApprovalSchema } from "@/schemas/loanApproval.schema";
import type DataTableFilter from "@/types/dataTableFilter";
import type { DynamicField } from "@/types/field";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import Null from "~/components/feature/Null.vue";
import FileIcon from "~/components/FileIcon.vue";
import type Currency from "~/interfaces/models/currency.model";
import type Loan from "~/interfaces/models/loan.model";
import type LoanDepartment from "~/interfaces/models/loanDepartment.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type LoanType from "~/interfaces/models/loanType.model";
import { LoanPermission } from "~/interfaces/models/permission.model";
import { ReviewType } from "~/interfaces/models/reviewType.model";
import type User from "~/interfaces/models/user.model";

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>({
    limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountLoanApprovals = ref("");
const numberOfRowPerPage = ref(10);
const {
    data: loanApprovalData,
    status,
    refresh: loanApprovalRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
    $ppFetch<Response<LoanApproval[]>>(apiPath.loanApproval.getAll, {
        query: dataTableFilters.value,
        onRequest() {
            rowStatus.value = "loading";
        },
        onResponse(context: any) {
            const xTotalLength = context.response.headers.get("X-total-length");
            totalCountLoanApprovals.value = xTotalLength !== "0" ? xTotalLength || "" : "";
            if (totalCountLoanApprovals.value) {
                rowStatus.value = "found";
            } else {
                rowStatus.value = "not found";
            }
        },
        onRefresh() {
            loanApprovalRefresh();
        },
    }),
);

watch(dataTableFilters, () => {
    loanApprovalRefresh();
});

const { data: currencySelectors } = useAsyncData(`currencySelectors`, () =>
    $ppFetch<Response<Currency[]>>(apiPath.currency.selector, {
        ignoreResponseError: true,
        method: "get",
    }),
);

const { data: loanSelectors } = useAsyncData(`loanSelectors`, () =>
    $ppFetch<Response<Loan[]>>(apiPath.loan.selector, {
        ignoreResponseError: true,
        method: "get",
    }),
);

const mutatedLoanSelectors = computed(() => (loanSelectors.value?.data || []).map((v) => ({
    id: v.id,
    name: `${v.document_number}`,
})));

const { data: loanProgressTypeSelectors } = useAsyncData(`loanProgressTypeSelectors`, () =>
    $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.selector, {
        ignoreResponseError: true,
        method: "get",
    }),
);

const { data: userSelectors } = useAsyncData(`userSelectors`, () =>
    $ppFetch<Response<User[]>>(apiPath.user.selector, {
        ignoreResponseError: true,
        method: "get",
    }),
);

const mutatedUserSelectors = computed(() => (userSelectors.value?.data || []).map((v) => ({
    id: v.id,
    name: `${v.username}${v.fullname ? ` | ${v.fullname}` : ""}`,
})));

const statusSelectors = ref(Object.values(LoanApprovalStatus).map((v) => ({
    id: v,
    label: v,
})));

const currentPage = ref(1);

const data = computed(() => {
    const result = (loanApprovalData.value?.data || []).map((value, index) => ({
        no: (index + 1).toString(),
        ...value,
        ...(value.approve_completed_date && {
            readable_approve_completed_date: dayjs
                .utc(value.approve_completed_date)
                .tz()
                .format(dateStr.dbDatetimeWithoutSecond),
        }),
        readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
        readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
    }));
    return result;
});

const columnHelper = createColumnHelper<LoanApproval>();

const expandColumn = columnHelper.accessor("expand", {
    enableResizing: false,
    header: ({ table }) => {
        return (
            <button
                onClick={table.getToggleAllRowsExpandedHandler()}
                class={{ "flex items-center": true }}
            >
                <Icon
                    icon={"fa-solid:angle-right"}
                    class={{ "rotate-90": table.getIsAllRowsExpanded(), "flex items-center": true }}
                />
            </button>
        );
    },
    cell: ({ row }) => {
        return (
            <button onClick={row.getToggleExpandedHandler()} class={{ "flex items-center": true }}>
                <Icon
                    icon={"fa-solid:angle-right"}
                    class={{ "rotate-90": row.getIsExpanded(), "flex items-center": true }}
                />
            </button>
        );
    },
    footer: (props) => props.column.id,
});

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
        header: () => "No",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("title", {
        id: "title",
        cell: (info) => info.getValue(),
        header: () => "Title",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("comment", {
        id: "comment",
        cell: (info) => info.getValue(),
        header: () => "Comment",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("status", {
        id: "status",
        cell: (info) => info.getValue(),
        header: () => "Status",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("file_path", {
        id: "file_path icon",
        cell: (info) => {
            return info.getValue() ? h(FileIcon, { filePath: info.getValue() || "", data: info.row.original }) : h(Null);
        },
        header: () => "Document file",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("is_deleted", {
        id: "is_deleted",
        cell: (info) => info.getValue() || h(Null),
        header: () => "Is deleted",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("readable_created_at", {
        id: "readable_created_at",
        cell: (info) => info.getValue(),
        header: () => "Created at",
        footer: (props) => props.column.id,
    }),
    columnHelper.accessor("readable_updated_at", {
        id: "readable_updated_at",
        cell: (info) => info.getValue(),
        header: () => "Updated at",
        footer: (props) => props.column.id,
    }),
];

const loanApprovalColumns = ref([...mainColumns]);

watch(rowStatus, () => {
    loanApprovalColumns.value = [
        ...(rowStatus.value === "found" ? [expandColumn] : []),
        ...(rowStatus.value === "found" ? [selectColumn] : []),
        ...mainColumns,
    ];
});

const titleFieldFilter = ref<DynamicField>({
    name: "filter_like_by_title",
    type: "string",
    label: "Title",
    value: "",
    inputAttributes: {
        placeholder: "Title",
        class: "h-[40px]",
    },
});

const commentFieldFilter = ref<DynamicField>({
    name: "filter_like_by_comment",
    type: "string",
    label: "Comment",
    value: "",
    inputAttributes: {
        placeholder: "Comment",
        class: "h-[40px]",
    },
});

const losDocumentNumberFieldFilter = ref<DynamicField>({
    name: "filter_like_by_los_document_number",
    type: "string",
    label: "LOS document number",
    value: "",
    inputAttributes: {
        placeholder: "LOS document number",
        class: "h-[40px]",
    },
});

const offeredByFieldFilter = ref<DynamicField>({
    name: "filter_like_by_offered_by",
    type: "string",
    label: "Offered by",
    value: "",
    inputAttributes: {
        placeholder: "Offered by",
        class: "h-[40px]",
    },
});

const elseOfferedByFieldFilter = ref<DynamicField>({
    name: "filter_like_by_else_offered_by",
    type: "string",
    label: "Also offered by",
    value: "",
    inputAttributes: {
        placeholder: "Also offered by",
        class: "h-[40px]",
    },
});

const loanApprovalTargetFieldFilter = ref<DynamicField>({
    name: "filter_like_by_loan_target",
    type: "string",
    label: "LoanApproval target",
    value: "",
    inputAttributes: {
        placeholder: "LoanApproval target",
        class: "h-[40px]",
    },
});

const loanApprovalAmountFieldFilter = ref<DynamicField>({
    name: "filter_like_by_loan_amount",
    type: "string",
    label: "LoanApproval amount",
    value: "",
    inputAttributes: {
        placeholder: "LoanApproval amount",
        class: "h-[40px]",
    },
});

const reviewTypeFieldFilter = ref<DynamicField>({
    name: "filter_like_by_review_type",
    type: "string",
    label: "Review type",
    value: "",
    inputAttributes: {
        placeholder: "Review type",
        class: "h-[40px]",
    },
});

const descriptionFieldFilter = ref<DynamicField>({
    name: "filter_like_by_description",
    type: "string",
    label: "Description",
    value: "",
    inputAttributes: {
        placeholder: "Description",
        class: "h-[40px]",
    },
});

const allTaskCompletedDateBetweenFieldFilter = ref<DynamicField>({
    name: "filter_date_time_between_by_all_task_completed_date",
    type: "date",
    label: "All task completed date",
    value: "",
    fieldControllerAttributes: {
        class: "col-span-full",
    },
    inputAttributes: {
        showTime: true,
        selectionMode: "range",
        placeholder: "All task completed date (between)",
        class: "h-[40px]",
    },
});

const reviewCompletedDateBetweenFieldFilter = ref<DynamicField>({
    name: "filter_date_time_between_by_review_completed_date",
    type: "date",
    label: "Review completed date",
    value: "",
    fieldControllerAttributes: {
        class: "col-span-full",
    },
    inputAttributes: {
        showTime: true,
        selectionMode: "range",
        placeholder: "Review completed date (between)",
        class: "h-[40px]",
    },
});

const documentReceivedDateBetweenFieldFilter = ref<DynamicField>({
    name: "filter_date_time_between_by_document_received_date",
    type: "date",
    label: "Document received date",
    value: "",
    fieldControllerAttributes: {
        class: "col-span-full",
    },
    inputAttributes: {
        showTime: true,
        selectionMode: "range",
        placeholder: "Document received date (between)",
        class: "h-[40px]",
    },
});

const createdAtBetweenFieldFilter = ref<DynamicField>({
    name: "filter_date_time_between_by_created_at",
    type: "date",
    label: "Created at",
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

const updatedAtBetweenFieldFilter = ref<DynamicField>({
    name: "filter_date_time_between_by_updated_at",
    type: "date",
    label: "Updated at",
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

const descriptionFieldSort = ref<DynamicField>({
    name: "sort_by_description",
    type: "sort",
    label: "Description",
    value: "",
});

const documentNumberFieldSort = ref<DynamicField>({
    name: "sort_by_document_number",
    type: "sort",
    label: "Document number",
    value: "",
});

const losDocumentNumberFieldFieldSort = ref<DynamicField>({
    name: "sort_by_los_document_number",
    type: "sort",
    label: "LOS document number",
    value: "",
});

const offeredByFieldSort = ref<DynamicField>({
    name: "sort_by_offered_by",
    type: "sort",
    label: "Offered by",
    value: "",
});

const elseOfferedByFieldSort = ref<DynamicField>({
    name: "sort_by_else_offered_by",
    type: "sort",
    label: "Also offered by",
    value: "",
});

const loanApprovalAmountFieldSort = ref<DynamicField>({
    name: "sort_by_loan_amount",
    type: "sort",
    label: "LoanApproval amount",
    value: "",
});

const loanApprovalTargetFieldSort = ref<DynamicField>({
    name: "sort_by_loan_target",
    type: "sort",
    label: "LoanApproval target",
    value: "",
});

const reviewTypeFieldSort = ref<DynamicField>({
    name: "sort_by_review_type",
    type: "sort",
    label: "Review type",
    value: "",
});

const allTaskCompletedDateFieldSort = ref<DynamicField>({
    name: "sort_by_all_task_completed_date",
    type: "sort",
    label: "All task completed date",
    value: "",
});

const reviewCompletedDateFieldSort = ref<DynamicField>({
    name: "sort_by_review_completed_date",
    type: "sort",
    label: "Review completed date",
    value: "",
});

const documentReceivedDateFieldSort = ref<DynamicField>({
    name: "sort_by_document_received_date",
    type: "sort",
    label: "Document received date",
    value: "",
});

const createdAtFieldSort = ref<DynamicField>({
    name: "sort_by_created_at",
    type: "sort",
    label: "created_at",
    value: "",
});

const updatedAtFieldSort = ref<DynamicField>({
    name: "sort_by_updated_at",
    type: "sort",
    label: "updated_at",
    value: "",
});

function handleFieldFilterChange(e: any) {
    switch (e.name) {
        case "filter_like_by_document_number":
            {
                documentNumberFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_los_document_number":
            {
                losDocumentNumberFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_offered_by":
            {
                offeredByFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_else_offered_by":
            {
                elseOfferedByFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_loan_amount":
            {
                loanApprovalAmountFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_loan_target":
            {
                loanApprovalTargetFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_review_type":
            {
                reviewTypeFieldFilter.value.value = e.value;
            }
            break;
        case "filter_like_by_description":
            {
                descriptionFieldFilter.value.value = e.value;
            }
            break;
        case "filter_date_time_between_by_all_task_completed_date":
            {
                allTaskCompletedDateBetweenFieldFilter.value.value = e.value;
            }
            break;
        case "filter_date_time_between_by_review_completed_date":
            {
                reviewCompletedDateBetweenFieldFilter.value.value = e.value;
            }
            break;
        case "filter_date_time_between_by_document_received_date":
            {
                documentReceivedDateBetweenFieldFilter.value.value = e.value;
            }
            break;
        case "filter_date_time_between_by_created_at":
            {
                createdAtBetweenFieldFilter.value.value = e.value;
            }
            break;
        case "filter_date_time_between_by_updated_at":
            {
                updatedAtBetweenFieldFilter.value.value = e.value;
            }
            break;
    }
}

function handleGlobalSearchSubmit() {
    const dataTableFiltersCurrent = {
        ...dataTableFilters.value,
        filter_global: globalSearch.value,
    } as any;

    if (currentPage.value > 1) {
        delete dataTableFiltersCurrent["offset"];
        currentPage.value = 1;
    }

    dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent);
}

function handleFieldSortChange(e: any) {
    switch (e.name) {
        case "sort_by_description":
            {
                descriptionFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_document_number":
            {
                documentNumberFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_los_document_number":
            {
                losDocumentNumberFieldFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_offered_by":
            {
                offeredByFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_else_offered_by":
            {
                elseOfferedByFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_loan_amount":
            {
                loanApprovalAmountFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_loan_target":
            {
                loanApprovalTargetFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_review_type":
            {
                reviewTypeFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_all_task_completed_date":
            {
                allTaskCompletedDateFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_review_completed_date":
            {
                reviewCompletedDateFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_document_received_date":
            {
                documentReceivedDateFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_created_at":
            {
                createdAtFieldSort.value.value = e.value;
            }
            break;
        case "sort_by_updated_at":
            {
                updatedAtFieldSort.value.value = e.value;
            }
            break;
    }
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

    if (currentPage.value > 1) {
        delete dataTableFiltersCurrent["offset"];
        currentPage.value = 1;
    }

    dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent) as any;
}

function handleSortSubmit(e: any) {
    dataTableFilters.value = removeObjectKeysWithFalsyValues({
        ...dataTableFilters.value,
        ...e,
    }) as any;
}

function handleResetFilters(e: any) {
    documentNumberFieldFilter.value.value = "";
    losDocumentNumberFieldFilter.value.value = "";
    offeredByFieldFilter.value.value = "";
    elseOfferedByFieldFilter.value.value = "";
    loanApprovalTargetFieldFilter.value.value = "";
    loanApprovalAmountFieldFilter.value.value = "";
    reviewTypeFieldFilter.value.value = "";
    descriptionFieldFilter.value.value = "";
    allTaskCompletedDateBetweenFieldFilter.value.value = "";
    reviewCompletedDateBetweenFieldFilter.value.value = "";
    documentReceivedDateBetweenFieldFilter.value.value = "";
    createdAtBetweenFieldFilter.value.value = "";
    updatedAtBetweenFieldFilter.value.value = "";

    descriptionFieldSort.value.value = "";
    documentNumberFieldSort.value.value = "";
    losDocumentNumberFieldFieldSort.value.value = "";
    offeredByFieldSort.value.value = "";
    elseOfferedByFieldSort.value.value = "";
    loanApprovalAmountFieldSort.value.value = "";
    loanApprovalTargetFieldSort.value.value = "";
    reviewTypeFieldSort.value.value = "";
    allTaskCompletedDateFieldSort.value.value = "";
    reviewCompletedDateFieldSort.value.value = "";
    documentReceivedDateFieldSort.value.value = "";
    createdAtFieldSort.value.value = "";
    updatedAtFieldSort.value.value = "";

    globalSearch.value = "";

    dataTableFilters.value = {
        limit: 10,
    };
}

function handlePageSelectionChange(e: any) {
    dataTableFilters.value = removeObjectKeysWithFalsyValues({
        ...dataTableFilters.value,
        limit: e,
    }) as any;
}

function handlePaginationChange(e: any) {
    dataTableFilters.value = removeObjectKeysWithFalsyValues({
        ...dataTableFilters.value,
        offset: (e - 1) * numberOfRowPerPage.value,
    }) as any;
    currentPage.value = e;
}

const isCreatedDialogOpen = ref(false);
const isUpdatedDialogOpen = ref(false);

const titleCreatedField = ref<DynamicField>({
    name: "title",
    type: "string",
    label: "Title",
    value: "",
    inputAttributes: {
        placeholder: "Title",
        class: "h-[40px]",
    },
});

const commentCreatedField = ref<DynamicField>({
    name: "comment",
    type: "textarea",
    label: "Comment",
    value: "",
    inputAttributes: {
        placeholder: "Title",
        class: "h-[40px]",
    },
});


const statusCreatedField = ref<DynamicField>({
    name: "status",
    type: "selector",
    label: "Status",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "Status",
        class: "h-[40px]",
    },
});

const approveCompletedDateCreatedField = ref<DynamicField>({
    name: "approve_completed_date",
    type: "date",
    label: "Approve completed date",
    value: "",
    inputAttributes: {
        showTime: true,
        selectionMode: "single",
        placeholder: "Approve completed date",
        class: "h-[40px]",
    },
});

const approvedByCreatedField = ref<DynamicField>({
    name: "approved_by",
    type: "selector",
    label: "Approved by",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "Approved by",
        label: "name",
        class: "h-[40px]",
    },
});

const loanCreatedField = ref<DynamicField>({
    name: "loan",
    type: "selector",
    label: "Loan",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "Loan",
        label: "name",
        class: "h-[40px]",
    },
});

const loanProgressTypeCreatedField = ref<DynamicField>({
    name: "loan_progress_type",
    type: "selector",
    label: "LoanApproval progress types",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "LoanApproval progress types",
        label: "name",
        class: "h-[40px]",
    },
});

const sentByCreatedField = ref<DynamicField>({
    name: "sent_by",
    type: "selector",
    label: "Sent by",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "Sent by",
        label: "name",
        class: "h-[40px]",
    },
});

const documentFileCreatedField = ref<DynamicField>({
    name: "document_file",
    type: "file",
    label: "Document file",
    value: "",
    fieldControllerAttributes: {
        class: "col-span-2",
    },
    inputAttributes: {
        placeholder: "Document file",
        label: "name",
        class: "h-[40px]",
    },
});

const idActiveUpdated = ref();

const titleUpdatedField = ref<DynamicField>({
    name: "title",
    type: "string",
    label: "Title",
    value: "",
    inputAttributes: {
        placeholder: "Title",
        class: "h-[40px]",
    },
});

const commentUpdatedField = ref<DynamicField>({
    name: "comment",
    type: "textarea",
    label: "Comment",
    value: "",
    inputAttributes: {
        placeholder: "Title",
        class: "h-[40px]",
    },
});


const statusUpdatedField = ref<DynamicField>({
    name: "status",
    type: "selector",
    label: "Status",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "Status",
        class: "h-[40px]",
    },
});

const approveCompletedDateUpdatedField = ref<DynamicField>({
    name: "approve_completed_date",
    type: "date",
    label: "Approve completed date",
    value: "",
    inputAttributes: {
        showTime: true,
        selectionMode: "single",
        placeholder: "Approve completed date",
        class: "h-[40px]",
    },
});

const approvedByUpdatedField = ref<DynamicField>({
    name: "approved_by",
    type: "selector",
    label: "Approved by",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "Approved by",
        label: "name",
        class: "h-[40px]",
    },
});

const loanUpdatedField = ref<DynamicField>({
    name: "loan",
    type: "selector",
    label: "Loan",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "Loan",
        label: "name",
        class: "h-[40px]",
    },
});

const loanProgressTypeUpdatedField = ref<DynamicField>({
    name: "loan_progress_type",
    type: "selector",
    label: "LoanApproval progress types",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "LoanApproval progress types",
        label: "name",
        class: "h-[40px]",
    },
});

const sentByUpdatedField = ref<DynamicField>({
    name: "sent_by",
    type: "selector",
    label: "Sent by",
    value: "",
    options: [],
    inputAttributes: {
        placeholder: "Sent by",
        label: "name",
        class: "h-[40px]",
    },
});

const documentFileUpdatedField = ref<DynamicField>({
    name: "document_file",
    type: "file",
    label: "Document file",
    value: "",
    fieldControllerAttributes: {
        class: "col-span-2",
    },
    inputAttributes: {
        placeholder: "Document file",
        label: "name",
        class: "h-[40px]",
    },
});

function handleCreatedFormFieldsChange(e: any) {
    switch (e.name) {
        case "title":
            {
                titleCreatedField.value.value = e.value;
            }
            break;

        case "comment":
            {
                commentCreatedField.value.value = e.value;
            }
            break;

        case "status":
            {
                statusCreatedField.value.value = e.value;
            }
            break;

        case "approve_completed_date":
            {
                approveCompletedDateCreatedField.value.value = e.value;
            }
            break;

        case "approved_by":
            {
                approvedByCreatedField.value.value = e.value;
            }
            break;

        case "loan":
            {
                loanCreatedField.value.value = e.value;
            }
            break;

        case "loan_progress_type":
            {
                loanProgressTypeCreatedField.value.value = e.value;
            }
            break;

        case "sent_by":
            {
                sentByCreatedField.value.value = e.value;
            }
            break;

        case "document_file":
            {
                documentFileCreatedField.value.value = e.value;
            }
            break;

    }
}

async function handleCreatedFormFieldsSubmit(e: any) {
    const resCreated = await $ppFetch<Response<any>>(apiPath.loanApproval.createOne, {
        ignoreResponseError: true,
        method: "post",
        body: {
            ...(e.title && {
                title: e.title,
            }),
            ...(e.comment && {
                comment: e.comment,
            }),
            ...(e.status && {
                status: e.status,
            }),
            ...(e.approve_completed_date && {
                approve_completed_date: dayjs
                    .utc(e.approve_completed_date)
                    .second(0)
                    .format(dateStr.dbDatetimeWithoutSecond),
            }),
            ...(e.approved_by && {
                approved_by_id: e.approved_by.id,
            }),
            ...(e.loan && {
                loan_id: e.loan.id,
            }),
            ...(e.loan_progress_type && {
                loan_progress_type_id: e.loan_progress_type.id,
            }),
            ...(e.sent_by && {
                sent_by_id: e.sent_by.id,
            }),
        },
    });

    if (!resCreated.errors) {
        if (e["document_file"]) {
            const formData = new FormData();
            formData.append("file", e["document_file"]);
            const resUploaded = await $ppFetch<Response<any>>(
                apiPath.file.upload + "/" + resCreated.data.id + "/document",
                {
                    ignoreResponseError: true,
                    method: "post",
                    body: formData,
                },
            );
            if (resUploaded.errors) {
                return addToast(JSON.stringify(resUploaded.errors), "error");
            }
        }

        addToast(message.created, "success");
        isCreatedDialogOpen.value = false;
        const dataTableFiltersCurrent = dataTableFilters.value;
        if (currentPage.value > 1) {
            delete dataTableFiltersCurrent["offset"];
        }
        dataTableFilters.value = {
            ...dataTableFiltersCurrent,
        };

    } else {
        addToast(JSON.stringify(resCreated.errors), "error");
    }
}

function handleCreatedFormOnUpdatingData() {
    statusCreatedField.value.options = statusSelectors.value || [];
    loanCreatedField.value.options = mutatedLoanSelectors.value || [];
    approvedByCreatedField.value.options = mutatedUserSelectors.value || [];
    loanProgressTypeCreatedField.value.options = loanProgressTypeSelectors.value?.data || [];
    sentByCreatedField.value.options = mutatedUserSelectors.value || [];
}

function handleCreatedFormOnHidden(e: any) {
    titleCreatedField.value.value = "";
    commentCreatedField.value.value = "";
    statusCreatedField.value.value = "";
    approveCompletedDateCreatedField.value.value = "";
    approvedByCreatedField.value.value = undefined;
    loanCreatedField.value.value = "";
    loanProgressTypeCreatedField.value.value = "";
    sentByCreatedField.value.value = "";
    documentFileCreatedField.value.value = "";

    statusCreatedField.value.options = [];
    loanCreatedField.value.options = [];
    approvedByCreatedField.value.options = [];
    loanProgressTypeCreatedField.value.options = [];
    sentByCreatedField.value.options = [];
}

function handleUpdatedFormFieldsChange(e: any) {
    switch (e.name) {
        case "title":
            {
                titleUpdatedField.value.value = e.value;
            }
            break;

        case "comment":
            {
                commentUpdatedField.value.value = e.value;
            }
            break;

        case "status":
            {
                statusUpdatedField.value.value = e.value;
            }
            break;

        case "approve_completed_date":
            {
                approveCompletedDateUpdatedField.value.value = e.value;
            }
            break;

        case "approved_by":
            {
                approvedByUpdatedField.value.value = e.value;
            }
            break;

        case "loan":
            {
                loanUpdatedField.value.value = e.value;
            }
            break;

        case "loan_progress_type":
            {
                loanProgressTypeUpdatedField.value.value = e.value;
            }
            break;

        case "sent_by":
            {
                sentByUpdatedField.value.value = e.value;
            }
            break;

        case "document_file":
            {
                documentFileUpdatedField.value.value = e.value;
            }
            break;
    }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
    const resUpdated = await $ppFetch<Response<any>>(apiPath.loanApproval.updateOne + "/" + idActiveUpdated.value, {
        ignoreResponseError: true,
        method: "PUT",
        body: {
            ...(commentUpdatedField.value.isNull ? {
                clear_comment: true,
            } : {
                ...(e.comment && {
                    comment: e.comment,
                }),
            }),
            ...(titleUpdatedField.value.isNull ? {
                clear_title: true,
            } : {
                ...(e.title && {
                    title: e.title,
                }),
            }),
            ...(approvedByUpdatedField.value.isNull ? {
                clear_approve_completed_date: true,
            } : {
                ...(e.approve_completed_date && {
                    approve_completed_date: e.approve_completed_date,
                }),
            }),
            ...(e.approved_by && {
                approved_by_id: e.approved_by.id,
            }),
            ...(e.sent_by && {
                sent_by_id: e.sent_by.id,
            }),
            ...(e.loan_progress_type && {
                loan_progress_type_id: e.loan_progress_type.id,
            }),
            ...(e.loan && {
                loan_id: e.loan.id,
            }),
        },
    });

    if (!resUpdated.errors) {
        if (documentFileUpdatedField.value.isNull) {
            const resDeleted = await $ppFetch<Response<any>>(
                apiPath.file.delete + "/" + resUpdated.data.id + "/document",
                {
                    ignoreResponseError: true,
                    method: "delete",
                },
            );
            if (resDeleted.errors) {
                return addToast(JSON.stringify(resDeleted.errors), "error");
            }
        } else {
            if (e["document_file"]) {
                const formData = new FormData();
                formData.append("file", e["document_file"]);
                const resUploaded = await $ppFetch<Response<any>>(
                    apiPath.file.upload + "/" + resUpdated.data.id + "/document",
                    {
                        ignoreResponseError: true,
                        method: "post",
                        body: formData,
                    },
                );
                if (resUploaded.errors) {
                    return addToast(JSON.stringify(resUploaded.errors), "error");
                }
            }
        }

        addToast(message.updated, "success");
        isUpdatedDialogOpen.value = false;
        const dataTableFiltersCurrent = dataTableFilters.value;
        if (currentPage.value > 1) {
            delete dataTableFiltersCurrent["offset"];
        }
        dataTableFilters.value = {
            ...dataTableFiltersCurrent,
        };

    } else {
        addToast(JSON.stringify(resUpdated.errors), "error");
    }
}

function handleUpdatedFormOnUpdatingData(e: any) {
    idActiveUpdated.value = data.value[e]?.id || "";
    const approvedBy = mutatedUserSelectors.value?.find(selector => selector.id === data.value[e]?.approved_by_id);
    const sentBy = mutatedUserSelectors.value?.find(selector => selector.id === data.value[e]?.sent_by_id);
    const loan = mutatedLoanSelectors.value?.find(selector => selector.id === data.value[e]?.loan_id);
    const loanProgressType = loanProgressTypeSelectors.value?.data.find(selector => selector.id === data.value[e]?.loan_progress_type_id);
    const status = statusSelectors.value?.find(selector => selector.id === data.value[e]?.status);

    statusUpdatedField.value.value = status || "";
    statusUpdatedField.value.options = statusSelectors.value || [];

    approvedByUpdatedField.value.value = approvedBy || "";
    approvedByUpdatedField.value.options = mutatedUserSelectors.value || [];

    sentByUpdatedField.value.value = sentBy || "";
    sentByUpdatedField.value.options = mutatedUserSelectors.value || [];

    loanUpdatedField.value.value = loan || "";
    loanUpdatedField.value.options = mutatedLoanSelectors.value || [];

    loanProgressTypeUpdatedField.value.value = loanProgressType || "";
    loanProgressTypeUpdatedField.value.options = loanProgressTypeSelectors.value?.data || [];

    documentFileUpdatedField.value.defaultValue = data.value[e]?.file_path || "";
    documentFileUpdatedField.value.additionValue = data.value[e];

    approvedByUpdatedField.value.value = data.value[e]?.approve_completed_date ? dayjs.utc(data.value[e]?.approve_completed_date).toDate() : "";

    titleUpdatedField.value.value = data.value[e]?.title || "";
    commentUpdatedField.value.value = data.value[e]?.comment || "";

}

function handleUpdatedFormOnHidden(e: any) {
    approveCompletedDateUpdatedField.value.value = "";
    approveCompletedDateUpdatedField.value.isNull = false;
    titleUpdatedField.value.value = "";
    titleUpdatedField.value.isNull = false;
    commentUpdatedField.value.value = "";
    commentUpdatedField.value.isNull = false;

    documentFileUpdatedField.value.defaultValue = "";
    documentFileUpdatedField.value.additionValue = undefined;
    documentFileUpdatedField.value.isNull = false;

    statusUpdatedField.value.value = "";
    statusUpdatedField.value.options = [];

    approvedByUpdatedField.value.value = "";
    approvedByUpdatedField.value.options = [];

    sentByUpdatedField.value.value = "";
    sentByUpdatedField.value.options = [];

    loanProgressTypeUpdatedField.value.value = "";
    loanProgressTypeUpdatedField.value.options = [];

    loanUpdatedField.value.value = "";
    loanUpdatedField.value.options = [];
}

async function handleDeleteOne(index: number) {
    const res = await $ppFetch<Response<any>>(apiPath.loanApproval.delete + "/" + data.value[index]?.id, {

        ignoreResponseError: true,
        method: "DELETE",
    });

    if (!res.errors) {
        addToast(message.deleted, "success");
        const dataTableFiltersCurrent = dataTableFilters.value;
        if (currentPage.value > 1) {
            delete dataTableFiltersCurrent["offset"];
        }
        dataTableFilters.value = {
            ...dataTableFiltersCurrent,
        };

        dataTableFilters.value = {
            ...dataTableFilters.value,
        };
    } else {
        addToast(JSON.stringify(res.errors), "error");
    }
}

async function handleDeleteAll(indexes: number[]) {
    const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
    const res = await $ppFetch<Response<any>>(
        apiPath.loanApproval.delete +
        qs.stringify({ id: ids }, { arrayFormat: "repeat", addQueryPrefix: true }),
        {
            ignoreResponseError: true,
            method: "DELETE",
        },
    );

    if (!res.errors) {
        addToast(message.deleted, "success");
        const dataTableFiltersCurrent = dataTableFilters.value;
        if (currentPage.value > 1) {
            delete dataTableFiltersCurrent["offset"];
        }
        dataTableFilters.value = {
            ...dataTableFiltersCurrent,
        };

        dataTableFilters.value = {
            ...dataTableFilters.value,
        };
    } else {
        addToast(JSON.stringify(res.errors), "error");
    }
}

const breadcrumbList = ref(
    generateBreadcrumb([
        { name: "home", url: "/management/home", onlyIcon: "ic:baseline-home" },
        { name: "loanApprovals", url: "/management/loanApprovals" },
    ]),
);
</script>
<template>
    <div class="management-breadcrumb mb-4">
        <Breadcrumb :breadcrumbList />
    </div>
    <DataTable create-form-title="Create loanApproval" update-form-title="Update loanApproval" :create-form="{
        form: { class: `grid grid-cols-2 gap-3 md-grid-cols-3 md:gap-3` },
        dialog: { style: { width: '850px' } },
    }" :update-form="{
        form: { class: `grid grid-cols-2 gap-3 md-grid-cols-3 md:gap-3` },
        dialog: { style: { width: '850px' } },
    }" :childTables="[{ accessor: 'roles', type: 'array', columns: ['name'] }]" :rows="data" :rowStatus
        :columns="loanApprovalColumns" :totalCount="totalCountLoanApprovals" v-model:globalSearch="globalSearch"
        @globalSearchSubmit="handleGlobalSearchSubmit" :fieldsFilter="[
            documentNumberFieldFilter,
            losDocumentNumberFieldFilter,
            offeredByFieldFilter,
            elseOfferedByFieldFilter,
            loanApprovalTargetFieldFilter,
            loanApprovalAmountFieldFilter,
            reviewTypeFieldFilter,
            descriptionFieldFilter,
            allTaskCompletedDateBetweenFieldFilter,
            reviewCompletedDateBetweenFieldFilter,
            documentReceivedDateBetweenFieldFilter,
            createdAtBetweenFieldFilter,
            updatedAtBetweenFieldFilter,
        ]" :fieldsSort="[
            descriptionFieldSort,
            documentNumberFieldSort,
            offeredByFieldSort,
            elseOfferedByFieldSort,
            loanApprovalAmountFieldSort,
            loanApprovalTargetFieldSort,
            losDocumentNumberFieldFieldSort,
            reviewTypeFieldSort,
            allTaskCompletedDateFieldSort,
            reviewCompletedDateFieldSort,
            documentReceivedDateFieldSort,
            loanApprovalAmountFieldSort,
            loanApprovalTargetFieldSort,
            createdAtFieldSort,
            updatedAtFieldSort,
        ]" :numberOfRowPerPage :currentPage v-model:isCreatedDialogOpen="isCreatedDialogOpen"
        v-model:isUpdatedDialogOpen="isUpdatedDialogOpen" :createdFormFields="[
            titleCreatedField,
            statusCreatedField,
            commentCreatedField,
            approvedByCreatedField,
            approveCompletedDateCreatedField,
            sentByCreatedField,
            loanCreatedField,
            loanProgressTypeCreatedField,
            documentFileCreatedField,
        ]" :updatedFormFields="[
            titleUpdatedField,
            statusUpdatedField,
            commentUpdatedField,
            approvedByUpdatedField,
            approveCompletedDateUpdatedField,
            sentByUpdatedField,
            loanUpdatedField,
            loanProgressTypeUpdatedField,
            documentFileUpdatedField,
        ]" :createdFormSchema="createdLoanApprovalSchema" :updatedFormSchema="updatedLoanApprovalSchema"
        @createdFormOnUpdatingData="handleCreatedFormOnUpdatingData"
        @createdFormFieldsChange="handleCreatedFormFieldsChange"
        @createdFormFieldsSubmit="handleCreatedFormFieldsSubmit" @createdFormOnHidden="handleCreatedFormOnHidden"
        @updatedFormFieldsChange="handleUpdatedFormFieldsChange"
        @updatedFormFieldsSubmit="handleUpdatedFormFieldsSubmit" @updatedFormOnHidden="handleUpdatedFormOnHidden"
        @updatedFormOnUpdatingData="handleUpdatedFormOnUpdatingData" @deleteAll="handleDeleteAll"
        @deleteOne="handleDeleteOne" @pageSelectionChange="handlePageSelectionChange"
        @paginationChange="handlePaginationChange" @fieldFilterChange="handleFieldFilterChange"
        @resetFilters="handleResetFilters" @filterSubmit="handleFilterSubmit" @fieldSortChange="handleFieldSortChange"
        @sortSubmit="handleSortSubmit" />
</template>
