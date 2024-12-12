<script setup lang="tsx">
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Loan from "@/interfaces/models/loan.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { createdLoanSchema, updatedLoanSchema } from "@/schemas/loan.schema";
import type DataTableFilter from "@/types/dataTableFilter";
import type { DynamicField } from "@/types/field";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import Drawer from "primevue/drawer";
import qs from "qs";
import { h } from "vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import Null from "~/components/feature/Null.vue";
import FileIcon from "~/components/FileIcon.vue";
import PreLoad from "~/components/PreLoad.vue";
import type Currency from "~/interfaces/models/currency.model";
import type LoanApproval from "~/interfaces/models/loanApproval.model";
import { LoanApprovalStatus } from "~/interfaces/models/loanApproval.model";
import type LoanDepartment from "~/interfaces/models/loanDepartment.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type LoanType from "~/interfaces/models/loanType.model";
import { LoanPermission } from "~/interfaces/models/permission.model";
import { ReviewType } from "~/interfaces/models/reviewType.model";
import { RoleSystem } from "~/interfaces/models/role.model";
import type User from "~/interfaces/models/user.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import _ from "lodash";
import { useI18n } from "vue-i18n";
import Popover from "primevue/popover";
import * as Stomp from "@stomp/stompjs";

const { t } = useI18n();

const $t = t;

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const preAuth = storeToRefs(preAuthStore);

const isRoleAllowed = computed(() =>
  hasAtLeastOnePermissionOrRole(
    [RoleSystem.SUPERADMIN],
    preAuth.activeUser.value?.role_names || [],
  ),
);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountLoans = ref("");
const numberOfRowPerPage = ref(10);
const {
  data: loanData,
  status,
  refresh: loanRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Loan[]>>(apiPath.loan.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountLoans.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountLoans.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError() {
      rowStatus.value = "not found";
    },
    onRefresh() {
      loanRefresh();
    },
  }),
);

watch(dataTableFilters, () => {
  loanRefresh();
});

const { data: currencySelectors } = useAsyncData(`currencySelectors`, () =>
  $ppFetch<Response<Currency[]>>(apiPath.currency.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const { data: loanDepartmentSelectors } = useAsyncData(`loanDepartmentSelectors`, () =>
  $ppFetch<Response<LoanDepartment[]>>(apiPath.loanDepartment.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const mutatedLoanDepartmentSelectors = computed(() =>
  (loanDepartmentSelectors.value?.data || []).map((v) => ({
    id: v.id,
    name: `${v.name}${v.code ? ` - ${v.code}` : ""}`,
  })),
);

const { data: loanProgressTypeSelectors } = useAsyncData(`loanProgressTypeSelectors`, () =>
  $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.getAll, {
    query: {
      filter_equal_by_is_result: false,
    },
    ignoreResponseError: true,
    method: "get",
  }),
);

const { data: loanTypeSelectors } = useAsyncData(`loanTypeSelectors `, () =>
  $ppFetch<Response<LoanType[]>>(apiPath.loanType.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const { data: userSelectors } = useAsyncData(`userSelectors`, () =>
  $ppFetch<Response<User[]>>(apiPath.user.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const mutatedUserSelectors = computed(() =>
  (userSelectors.value?.data || []).map((v) => ({
    id: v.id,
    name: `${v.username}${v.fullname ? ` | ${v.fullname}` : ""}`,
  })),
);

const reviewTypeSelectors = ref(
  Object.values(ReviewType).map((v) => ({
    id: v,
    label: v,
  })),
);

const loanPermissionSelectors = ref(
  Object.values(LoanPermission).map((v) => ({
    id: v,
    label: v,
  })),
);

const currentPage = ref(1);

const data = computed(() => {
  const result = (loanData.value?.data || []).map((value, index) => ({
    no: dataTableFilters.value.limit
      ? (index + 1 + (currentPage.value - 1) * dataTableFilters.value.limit).toString()
      : (index + 1).toString(),
    ...value,
    ...(value.all_task_completed_date && {
      readable_all_task_completed_date: dayjs
        .utc(value.all_task_completed_date)
        .tz()
        .format(dateStr.dbDatetimeWithoutSecond),
    }),
    ...(value.review_completed_date && {
      readable_review_completed_date: dayjs
        .utc(value.review_completed_date)
        .tz()
        .format(dateStr.dbDatetimeWithoutSecond),
    }),
    ...(value.document_received_date && {
      readable_document_received_date: dayjs
        .utc(value.document_received_date)
        .tz()
        .format(dateStr.dbDatetimeWithoutSecond),
    }),
    readable_loan_amount: `${formatNumber(value.loan_amount)} ${value.currency?.code}`,
    readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
    readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
  }));
  return result;
});

const columnHelper = createColumnHelper<Loan>();

const isDisplayingProgresses = ref(false);

const loanProgressTypeShowing = ref<any>();

async function handleShowLoanProgresses(loanId: any) {
  const loan = await $ppFetch<Response<Loan[]>>(apiPath.loan.getAll, {
    query: {
      filter_equal_by_id: loanId,
      include_fields: ["id", "loan_approvals"],
    },
  });

  const sortloanProgressTypes = (loanProgressTypeList: LoanProgressType[]) => {
    return loanProgressTypeList.sort((a, b) => {
      if (a.order_number !== b.order_number) {
        return b.order_number - a.order_number;
      } else {
        return b.id - a.id;
      }
    });
  };

  loanProgressTypeShowing.value = {
    ...(loanProgressTypeSelectors.value as any),
    data: sortloanProgressTypes(
      loanProgressTypeSelectors.value?.data.map((lp: any) => ({
        ...lp,
        is_approved: loan.data[0]?.loan_approvals?.find((la) => la.loan_progress_type_id === lp.id)
          ?.status,
      })) || [],
    ),
  };

  isDisplayingProgresses.value = true;
}

const showLoanApprovalDetailsColumn = columnHelper.accessor("show_loan_approval_details", {
  enableResizing: false,
  header: ({ table }) => {
    return null;
  },
  cell: ({ row }) => {
    return (
      <button
        onClick={() => navigateTo({ name: "loan-details", params: { id: row.original.id } })}
        class={{ "flex items-center": true }}
      >
        <Icon
          icon={"mdi:file-find"}
          class={{ "flex items-center": true }}
          height="none"
          style={{ width: "20px", height: "20px" }}
        />
      </button>
    );
  },
  footer: (props) => props.column.id,
});

const showLoanApprovalProgressesColumn = columnHelper.accessor("show_loan_approval_progresses", {
  enableResizing: false,
  header: ({ table }) => {
    return null;
  },
  cell: ({ row }) => {
    return (
      <button
        onClick={() => handleShowLoanProgresses(row.original.id)}
        class={{ "flex items-center": true }}
      >
        <Icon
          icon={"mingcute:eye-line"}
          class={{ "flex items-center": true }}
          height="none"
          style={{ width: "20px", height: "20px" }}
        />
      </button>
    );
  },
  footer: (props) => props.column.id,
});

//send loan approval for processing
const isOnConfirmSendingPopperOpen = ref();

const activeLoan = ref();

const confirmPopperToggle = (event: any, activeRow: any) => {
  activeLoan.value = activeRow;
  isOnConfirmSendingPopperOpen.value.toggle(event);
};

async function handleOnConfirmSending() {
  try {
    const resSent = await $ppFetch<Response<any>>(apiPath.features.send, {
      ignoreResponseError: true,
      method: "POST",
      body: {
        loan_id: activeLoan.value.id,
      },
    });
    if (!resSent.errors) {
      addToast("The loan has been successfully sent for processing", "success");
      dataTableFilters.value = {
        ...dataTableFilters.value,
      };
      isOnConfirmSendingPopperOpen.value = undefined;
    }

    if (resSent.errors) {
      return addToast(JSON.stringify(resSent.errors), "error");
    }
  } finally {
  }
}

const sendLoanApprovalProgressesColumn = columnHelper.accessor("send_loan_approval_progresses", {
  enableResizing: false,
  header: ({ table }) => {
    return null;
  },
  cell: ({ row }) => {
    return (
      <div>
        {row.original.loan_approvals && row.original.loan_approvals.length > 0 ? (
          <div class={{ "flex items-center": true }}>
            <Icon
              icon={"emojione:white-heavy-check-mark"}
              class={{ "flex items-center": true }}
              height="none"
              style={{ width: "20px", height: "20px" }}
            />
          </div>
        ) : (
          <button
            onClick={(e) => confirmPopperToggle(e, row.original)}
            class={{ "flex items-center": true }}
          >
            <Icon
              icon={"lets-icons:send-fill"}
              class={{ "flex items-center": true }}
              height="none"
              style={{ width: "20px", height: "20px" }}
            />
          </button>
        )}
      </div>
    );
  },
  footer: (props) => props.column.id,
});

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

const mainColumns: any[] = [
  columnHelper.accessor("no", {
    enableResizing: false,
    id: "no",
    cell: (info) => info.getValue(),
    header: () => "No",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("document_number", {
    id: "document_number",
    cell: (info) => info.getValue(),
    header: "Document number",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("file_path", {
    id: "file_path icon",
    cell: (info) => {
      return info.getValue() ? h(FileIcon, { filePath: info.getValue() || "" }) : h(Null);
    },
    header: "Document file",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("los_document_number", {
    id: "los_document_number",
    cell: (info) => info.getValue(),
    header: "LOS document number",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("loan_target", {
    id: "loan_target",
    cell: (info) => info.getValue(),
    header: "Loan target",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("readable_loan_amount", {
    id: "readable_loan_amount",
    cell: (info) => info.getValue(),
    header: "Loan amount",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("description", {
    id: "description",
    cell: (info) => info.getValue() || h(Null),
    header: "Description",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("review_type", {
    id: "review_type",
    cell: (info) => info.getValue(),
    header: "Review type",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("offered_by", {
    id: "offered_by",
    cell: (info) => info.getValue(),
    header: "Offered by",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("else_offered_by", {
    id: "else_offered_by",
    cell: (info) => info.getValue() || h(Null),
    header: "Also offered by",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("readable_review_completed_date", {
    id: "readable_review_completed_date",
    cell: (info) => info.getValue() || h(Null),
    header: "Review completed date",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("readable_document_received_date", {
    id: "readable_document_received_date",
    cell: (info) => info.getValue() || h(Null),
    header: "Document received date",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("readable_all_task_completed_date", {
    id: "readable_all_task_completed_date",
    cell: (info) => info.getValue() || h(Null),
    header: "All task completed date",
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

const loanColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  loanColumns.value = [
    /* ...(rowStatus.value === "found" ? [expandColumn] : []), */
    // ...(rowStatus.value === "found" ? [showLoanApprovalDetailsColumn] : []),
    ...(rowStatus.value === "found" ? [showLoanApprovalProgressesColumn] : []),
    ...(rowStatus.value === "found" ? [sendLoanApprovalProgressesColumn] : []),
    ...(rowStatus.value === "found" ? [selectColumn] : []),
    ...mainColumns,
  ];
});

const documentNumberFieldFilter = ref<DynamicField>({
  name: "filter_like_by_document_number",
  type: "string",
  label: "Document number",
  value: "",
  inputAttributes: {
    placeholder: "Document number",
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

const loanTargetFieldFilter = ref<DynamicField>({
  name: "filter_like_by_loan_target",
  type: "string",
  label: "Loan target",
  value: "",
  inputAttributes: {
    placeholder: "Loan target",
    class: "h-[40px]",
  },
});

const loanAmountFieldFilter = ref<DynamicField>({
  name: "filter_like_by_loan_amount",
  type: "string",
  label: "Loan amount",
  value: "",
  inputAttributes: {
    placeholder: "Loan amount",
    class: "h-[40px]",
  },
});

const reviewTypeFieldFilter = ref<DynamicField>({
  name: "filter_like_by_review_type",
  type: "selector",
  label: "Review type",
  value: "",
  options: reviewTypeSelectors.value || [],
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

const loanAmountFieldSort = ref<DynamicField>({
  name: "sort_by_loan_amount",
  type: "sort",
  label: "Loan amount",
  value: "",
});

const loanTargetFieldSort = ref<DynamicField>({
  name: "sort_by_loan_target",
  type: "sort",
  label: "Loan target",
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
        loanAmountFieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_loan_target":
      {
        loanTargetFieldFilter.value.value = e.value;
      }
      break;
    case "filter_like_by_review_type":
      {
        reviewTypeFieldFilter.value.value = e.value?.label || "";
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
        loanAmountFieldSort.value.value = e.value;
      }
      break;
    case "sort_by_loan_target":
      {
        loanTargetFieldSort.value.value = e.value;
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
  const allTaskCompletedDateBetween =
    e.filter_date_time_between_by_all_task_completed_date &&
    e.filter_date_time_between_by_all_task_completed_date.length === 2
      ? [
          dayjs
            .utc(e.filter_date_time_between_by_all_task_completed_date[0])
            .second(0)
            .format(dateStr.dbDatetime),
          dayjs
            .utc(e.filter_date_time_between_by_all_task_completed_date[1])
            .second(59)
            .format(dateStr.dbDatetime),
        ].join(", ")
      : "";

  const reviewCompletedDateBetween =
    e.filter_date_time_between_by_review_completed_date &&
    e.filter_date_time_between_by_review_completed_date.length === 2
      ? [
          dayjs
            .utc(e.filter_date_time_between_by_review_completed_date[0])
            .second(0)
            .format(dateStr.dbDatetime),
          dayjs
            .utc(e.filter_date_time_between_by_review_completed_date[1])
            .second(59)
            .format(dateStr.dbDatetime),
        ].join(", ")
      : "";

  const documentReceivedDateBetween =
    e.filter_date_time_between_by_document_received_date &&
    e.filter_date_time_between_by_document_received_date.length === 2
      ? [
          dayjs
            .utc(e.filter_date_time_between_by_document_received_date[0])
            .second(0)
            .format(dateStr.dbDatetime),
          dayjs
            .utc(e.filter_date_time_between_by_document_received_date[1])
            .second(59)
            .format(dateStr.dbDatetime),
        ].join(", ")
      : "";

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
    ...(allTaskCompletedDateBetween && {
      filter_date_time_between_by_all_task_completed_date: allTaskCompletedDateBetween,
    }),
    ...(reviewCompletedDateBetween && {
      filter_date_time_between_by_review_completed_date: reviewCompletedDateBetween,
    }),
    ...(documentReceivedDateBetween && {
      filter_date_time_between_by_document_received_date: documentReceivedDateBetween,
    }),
    ...(updatedAtBetween && {
      filter_date_time_between_by_updated_at: updatedAtBetween,
    }),
    ...(createdAtBetween && {
      filter_date_time_between_by_created_at: createdAtBetween,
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
  loanTargetFieldFilter.value.value = "";
  loanAmountFieldFilter.value.value = "";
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
  loanAmountFieldSort.value.value = "";
  loanTargetFieldSort.value.value = "";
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
  const dataTableFiltersCurrent = {
    ...dataTableFilters.value,
    limit: e,
  } as any;

  if (currentPage.value > 1) {
    delete dataTableFiltersCurrent["offset"];
    currentPage.value = 1;
  }

  if (e === "ALL") {
    delete dataTableFiltersCurrent["limit"];
  }

  numberOfRowPerPage.value = e === "ALL" ? parseInt(totalCountLoans.value) : e;
  dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent);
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

const losDocumentNumberCreatedField = ref<DynamicField>({
  name: "los_document_number",
  type: "string",
  label: "LOS document number",
  value: "",
  inputAttributes: {
    placeholder: "LOS document number",
    class: "h-[40px]",
  },
});

const documentNumberCreatedField = ref<DynamicField>({
  name: "document_number",
  type: "string",
  label: "Document number",
  value: "",
  inputAttributes: {
    disabled: true,
    placeholder: "Document number",
    class: "h-[40px]",
  },
});

const permissionCreatedField = ref<DynamicField>({
  name: "permission",
  type: "selector",
  label: "Permission",
  value: "",
  inputAttributes: {
    placeholder: "Permission",
    class: "h-[40px]",
  },
});

const offeredByCreatedField = ref<DynamicField>({
  name: "offered_by",
  type: "string",
  label: "Offered by",
  value: "",
  inputAttributes: {
    placeholder: "Offered by",
    class: "h-[40px]",
  },
});

const elseOfferedByCreatedField = ref<DynamicField>({
  name: "else_offered_by",
  type: "string",
  label: "Also offered by",
  value: "",
  inputAttributes: {
    placeholder: "Also offered by",
    class: "h-[40px]",
  },
});

const loanTargetCreatedField = ref<DynamicField>({
  name: "loan_target",
  type: "string",
  label: "Loan target",
  value: "",
  inputAttributes: {
    placeholder: "Loan target",
    class: "h-[40px]",
  },
});

const loanAmountCreatedField = ref<DynamicField>({
  name: "loan_amount",
  type: "number",
  label: "Loan amount",
  value: undefined,
  inputAttributes: {
    placeholder: "Loan amount",
    class: "h-[40px]",
  },
});

const reviewTypeCreatedField = ref<DynamicField>({
  name: "review_type",
  type: "selector",
  label: "Review type",
  value: "",
  inputAttributes: {
    placeholder: "Review type",
    class: "h-[40px]",
  },
});

const descriptionCreatedField = ref<DynamicField>({
  name: "description",
  type: "textarea",
  label: "Description",
  value: "",
  fieldWrapperAttributes: {
    class: "grow",
  },
  fieldControllerAttributes: {
    class: "col-span-2 row-span-2",
  },
  inputAttributes: {
    placeholder: "Description",
    class: "h-full",
  },
});

const allTaskCompletedDateCreatedField = ref<DynamicField>({
  name: "all_task_completed_date",
  type: "date",
  label: "All task completed date",
  value: "",
  inputAttributes: {
    showTime: true,
    selectionMode: "single",
    placeholder: "All task completed date",
    class: "h-[40px]",
  },
});

const reviewCompletedDateCreatedField = ref<DynamicField>({
  name: "review_completed_date",
  type: "date",
  label: "Review completed date",
  value: "",
  inputAttributes: {
    showTime: true,
    selectionMode: "single",
    placeholder: "Review completed date",
    class: "h-[40px]",
  },
});

const documentReceivedDateCreatedField = ref<DynamicField>({
  name: "document_received_date",
  type: "date",
  label: "Document received date",
  value: "",
  inputAttributes: {
    showTime: true,
    selectionMode: "single",
    placeholder: "Document received date",
    class: "h-[40px]",
  },
});

const currenciesCreatedField = ref<DynamicField>({
  name: "currency",
  type: "selector",
  label: "Currencies",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Currencies",
    label: "name",
    class: "h-[40px]",
  },
});

const loanDepartmentsCreatedField = ref<DynamicField>({
  name: "loan_department",
  type: "selector",
  label: "Loan departments",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Loan departments",
    label: "name",
    class: "h-[40px]",
  },
});

const loanProgressTypeCreatedField = ref<DynamicField>({
  name: "loan_progress_type",
  type: "selector",
  label: "Loan progress types",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Loan progress types",
    label: "name",
    class: "h-[40px]",
  },
});

const loanTypeCreatedField = ref<DynamicField>({
  name: "loan_type",
  type: "selector",
  label: "Loan type",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Loan type",
    label: "name",
    class: "h-[40px]",
  },
});

const reportedByCreatedField = ref<DynamicField>({
  name: "reported_by",
  type: "selector",
  label: "Reported by",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Reported by",
    label: "name",
    class: "h-[40px]",
  },
});

const responsibleByCreatedField = ref<DynamicField>({
  name: "responsible_by",
  type: "selector",
  label: "Responsible by",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Responsible by",
    label: "name",
    class: "h-[40px]",
  },
});

const resultConsiderationCreatedField = ref<DynamicField>({
  name: "result_consideration",
  type: "selector",
  label: "Result consideration",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Result consideration",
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

const losDocumentNumberUpdatedField = ref<DynamicField>({
  name: "los_document_number",
  type: "string",
  label: "LOS document number",
  value: "",
  inputAttributes: {
    placeholder: "LOS document number",
    class: "h-[40px]",
  },
});

const documentNumberUpdatedField = ref<DynamicField>({
  name: "document_number",
  type: "string",
  label: "Document number",
  value: "",
  inputAttributes: {
    disabled: true,
    placeholder: "Document number",
    class: "h-[40px]",
  },
});

const permissionUpdatedField = ref<DynamicField>({
  name: "permission",
  type: "selector",
  label: "Permission",
  value: "",
  inputAttributes: {
    placeholder: "Permission",
    class: "h-[40px]",
  },
});

const offeredByUpdatedField = ref<DynamicField>({
  name: "offered_by",
  type: "string",
  label: "Offered by",
  value: "",
  canBeNull: true,
  isNull: false,
  inputAttributes: {
    placeholder: "Offered by",
    class: "h-[40px]",
  },
});

const elseOfferedByUpdatedField = ref<DynamicField>({
  name: "else_offered_by",
  type: "string",
  label: "Also offered by",
  value: "",
  canBeNull: true,
  isNull: false,
  inputAttributes: {
    placeholder: "Also offered by",
    class: "h-[40px]",
  },
});

const loanTargetUpdatedField = ref<DynamicField>({
  name: "loan_target",
  type: "string",
  label: "Loan target",
  value: "",
  inputAttributes: {
    placeholder: "Loan target",
    class: "h-[40px]",
  },
});

const loanAmountUpdatedField = ref<DynamicField>({
  name: "loan_amount",
  type: "number",
  label: "Loan amount",
  value: undefined,
  inputAttributes: {
    placeholder: "Loan amount",
    class: "h-[40px]",
  },
});

const reviewTypeUpdatedField = ref<DynamicField>({
  name: "review_type",
  type: "selector",
  label: "Review type",
  value: "",
  inputAttributes: {
    placeholder: "Review type",
    class: "h-[40px]",
  },
});

const descriptionUpdatedField = ref<DynamicField>({
  name: "description",
  type: "textarea",
  label: "Description",
  value: "",
  canBeNull: true,
  isNull: false,
  fieldWrapperAttributes: {
    class: "grow",
  },
  fieldControllerAttributes: {
    class: "col-span-2 row-span-2",
  },
  inputAttributes: {
    placeholder: "Description",
    class: "h-full",
  },
});

const allTaskCompletedDateUpdatedField = ref<DynamicField>({
  name: "all_task_completed_date",
  type: "date",
  label: "All task completed date",
  value: "",
  canBeNull: true,
  isNull: false,
  inputAttributes: {
    showTime: true,
    selectionMode: "single",
    placeholder: "All task completed date",
    class: "h-[40px]",
  },
});

const reviewCompletedDateUpdatedField = ref<DynamicField>({
  name: "review_completed_date",
  type: "date",
  label: "Review completed date",
  value: "",
  canBeNull: true,
  isNull: false,
  inputAttributes: {
    showTime: true,
    selectionMode: "single",
    placeholder: "Review completed date",
    class: "h-[40px]",
  },
});

const documentReceivedDateUpdatedField = ref<DynamicField>({
  name: "document_received_date",
  type: "date",
  label: "Document received date",
  value: "",
  canBeNull: true,
  isNull: false,
  inputAttributes: {
    showTime: true,
    selectionMode: "single",
    placeholder: "Document received date",
    class: "h-[40px]",
  },
});

const currenciesUpdatedField = ref<DynamicField>({
  name: "currency",
  type: "selector",
  label: "Currencies",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Currencies",
    label: "name",
    class: "h-[40px]",
  },
});

const loanDepartmentsUpdatedField = ref<DynamicField>({
  name: "loan_department",
  type: "selector",
  label: "Loan departments",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Loan departments",
    label: "name",
    class: "h-[40px]",
  },
});

const loanProgressTypeUpdatedField = ref<DynamicField>({
  name: "loan_progress_type",
  type: "selector",
  label: "Loan progress types",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Loan progress types",
    label: "name",
    class: "h-[40px]",
  },
});

const loanTypeUpdatedField = ref<DynamicField>({
  name: "loan_type",
  type: "selector",
  label: "Loan type",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Loan type",
    label: "name",
    class: "h-[40px]",
  },
});

const reportedByUpdatedField = ref<DynamicField>({
  name: "reported_by",
  type: "selector",
  label: "Reported by",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Reported by",
    label: "name",
    class: "h-[40px]",
  },
});

const responsibleByUpdatedField = ref<DynamicField>({
  name: "responsible_by",
  type: "selector",
  label: "Responsible by",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "Responsible by",
    label: "name",
    class: "h-[40px]",
  },
});

const resultConsiderationUpdatedField = ref<DynamicField>({
  name: "result_consideration",
  type: "selector",
  label: "Result consideration",
  value: "",
  options: [],
  canBeNull: true,
  isNull: false,
  inputAttributes: {
    placeholder: "Result consideration",
    label: "name",
    class: "h-[40px]",
  },
});

const documentFileUpdatedField = ref<DynamicField>({
  name: "document_file",
  type: "file",
  label: "Document file",
  value: "",
  canBeNull: true,
  isNull: false,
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
    case "los_document_number":
      {
        losDocumentNumberCreatedField.value.value = e.value;
      }
      break;

    case "offered_by":
      {
        offeredByCreatedField.value.value = e.value;
      }
      break;

    case "else_offered_by":
      {
        elseOfferedByCreatedField.value.value = e.value;
      }
      break;

    case "loan_target":
      {
        loanTargetCreatedField.value.value = e.value;
      }
      break;

    case "document_file":
      {
        documentFileCreatedField.value.value = e.value;
      }
      break;

    case "loan_amount":
      {
        loanAmountCreatedField.value.value = e.value;
      }
      break;

    case "review_type":
      {
        reviewTypeCreatedField.value.value = e.value;
      }
      break;

    case "description":
      {
        descriptionCreatedField.value.value = e.value;
      }
      break;

    case "all_task_completed_date":
      {
        allTaskCompletedDateCreatedField.value.value = e.value;
      }
      break;

    case "review_completed_date":
      {
        reviewCompletedDateCreatedField.value.value = e.value;
      }
      break;

    case "document_received_date":
      {
        documentReceivedDateCreatedField.value.value = e.value;
      }
      break;

    case "currency":
      {
        currenciesCreatedField.value.value = e.value;
      }
      break;

    case "loan_department":
      {
        /* if (e.value?.name) {
          const loanDocumentNumber = generateLoanDocumentNumber(e.value.name.replace(/ /g, ""));
          documentNumberCreatedField.value.value = loanDocumentNumber + "-(loan order number)";
          documentNumberCreatedField.value.additionValue = loanDocumentNumber;
        } else {
          documentNumberCreatedField.value.value = "";
        } */
        loanDepartmentsCreatedField.value.value = e.value;
      }
      break;

    case "loan_progress_type":
      {
        loanProgressTypeCreatedField.value.value = e.value;
      }
      break;

    case "loan_type":
      {
        loanTypeCreatedField.value.value = e.value;
      }
      break;

    case "reported_by":
      {
        reportedByCreatedField.value.value = e.value;
      }
      break;

    case "responsible_by":
      {
        responsibleByCreatedField.value.value = e.value;
      }
      break;

    case "result_consideration":
      {
        resultConsiderationCreatedField.value.value = e.value;
      }
      break;
  }
}

async function handleCreatedFormFieldsSubmit(e: any) {
  isCreating.value = true;
  try {
    const resCreated = await $ppFetch<Response<any>>(apiPath.loan.createOne, {
      ignoreResponseError: true,
      method: "post",
      body: {
        los_document_number: e.los_document_number,
        ...(e.offered_by && {
          offered_by: e.offered_by,
        }),
        ...(e.else_offered_by && {
          else_offered_by: e.else_offered_by,
        }),
        loan_target: e.loan_target,
        loan_amount: e.loan_amount,
        ...(e.review_type && {
          review_type: e.review_type.id,
        }),
        ...(e.document_number && {
          document_number: documentNumberCreatedField.value.value,
        }),
        ...(e.description && {
          description: e.description,
        }),
        ...(e.all_task_completed_date && {
          all_task_completed_date: dayjs
            .utc(e.all_task_completed_date)
            .second(0)
            .format(dateStr.dbDatetimeWithoutSecondSlash),
        }),
        ...(e.review_completed_date && {
          review_completed_date: dayjs
            .utc(e.review_completed_date)
            .second(0)
            .format(dateStr.dbDatetimeWithoutSecondSlash),
        }),
        ...(e.document_received_date && {
          document_received_date: dayjs
            .utc(e.document_received_date)
            .second(0)
            .format(dateStr.dbDatetimeWithoutSecondSlash),
        }),
        ...(e.currency && {
          currency_id: e.currency.id,
        }),
        ...(e.loan_department && {
          loan_department_id: e.loan_department.id,
        }),
        ...(e.loan_progress_type && {
          loan_progress_type_id: e.loan_progress_type.id,
        }),
        ...(e.loan_type && {
          loan_type_id: e.loan_type.id,
        }),
        ...(e.reported_by && {
          reported_by_id: e.reported_by.id,
        }),
        ...(e.responsible_by && {
          responsible_by_id: e.responsible_by.id,
        }),
        ...(e.result_consideration && {
          result_consideration_id: e.result_consideration.id,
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
  } finally {
    isCreating.value = false;
  }
}

let socket: Stomp.Client | null = null;

onMounted(() => {
  socket = new Stomp.Client({
    brokerURL: "ws://localhost:8085/ws",
    debug: (str) => {
      console.log("STOMP Debug: ", str);
    },
    reconnectDelay: 5000,
    onConnect: () => {
      console.log("Connected to WebSocket");

      socket?.subscribe("/trigger/created-loan", (message) => {
        const body = JSON.parse(message.body);
        console.log("Received message: ", body);
      });
    },
    onStompError: (frame) => {
      console.error("Broker reported error: ", frame.headers["message"]);
      console.error("Additional details: ", frame.body);
    },
  });

  socket.activate();
});

onUnmounted(() => {
  if (socket) {
    socket.deactivate();
    console.log("WebSocket connection closed.");
  }
});

function handleCreatedFormOnUpdatingData() {
  permissionCreatedField.value.options = loanPermissionSelectors.value || [];
  reviewTypeCreatedField.value.options = reviewTypeSelectors.value || [];
  currenciesCreatedField.value.options = currencySelectors.value?.data || [];
  loanTypeCreatedField.value.options = loanTypeSelectors.value?.data || [];
  loanDepartmentsCreatedField.value.options = mutatedLoanDepartmentSelectors.value || [];
  loanProgressTypeCreatedField.value.options = loanProgressTypeSelectors.value?.data || [];
  resultConsiderationCreatedField.value.options = loanProgressTypeSelectors.value?.data || [];
  reportedByCreatedField.value.options = mutatedUserSelectors.value || [];
  responsibleByCreatedField.value.options = mutatedUserSelectors.value || [];
  documentNumberCreatedField.value.value = (Number(totalCountLoans.value) + 1)
    .toString()
    .padStart(3, "0");
}

function handleCreatedFormOnHidden(e: any) {
  losDocumentNumberCreatedField.value.value = "";
  documentNumberCreatedField.value.value = "";
  offeredByCreatedField.value.value = "";
  elseOfferedByCreatedField.value.value = "";
  loanTargetCreatedField.value.value = "";
  loanAmountCreatedField.value.value = undefined;
  reviewTypeCreatedField.value.value = "";
  descriptionCreatedField.value.value = "";
  allTaskCompletedDateCreatedField.value.value = "";
  reviewCompletedDateCreatedField.value.value = "";
  documentReceivedDateCreatedField.value.value = "";
  currenciesCreatedField.value.value = "";
  loanDepartmentsCreatedField.value.value = "";
  loanProgressTypeCreatedField.value.value = "";
  loanTypeCreatedField.value.value = "";
  reportedByCreatedField.value.value = "";
  responsibleByCreatedField.value.value = "";
  resultConsiderationCreatedField.value.value = "";

  permissionCreatedField.value.options = [];
  currenciesCreatedField.value.options = [];
  loanDepartmentsCreatedField.value.options = [];
  loanProgressTypeCreatedField.value.options = [];
  loanTypeCreatedField.value.options = [];
  reportedByCreatedField.value.options = [];
  responsibleByCreatedField.value.options = [];
  resultConsiderationCreatedField.value.options = [];
}

function handleUpdatedFormFieldsChange(e: any) {
  switch (e.name) {
    case "los_document_number":
      {
        losDocumentNumberUpdatedField.value.value = e.value;
      }
      break;

    case "document_number":
      {
        documentNumberUpdatedField.value.value = e.value;
      }
      break;

    case "offered_by":
      {
        offeredByUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          offeredByUpdatedField.value.value = e.value;
        }
      }
      break;

    case "else_offered_by":
      {
        elseOfferedByUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          elseOfferedByUpdatedField.value.value = e.value;
        }
      }
      break;

    case "loan_target":
      {
        loanTargetUpdatedField.value.value = e.value;
      }
      break;

    case "document_file":
      {
        documentFileUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          documentFileUpdatedField.value.value = e.value;
        }
      }
      break;

    case "loan_amount":
      {
        loanAmountUpdatedField.value.value = e.value;
      }
      break;

    case "review_type":
      {
        reviewTypeUpdatedField.value.value = e.value;
      }
      break;

    case "description":
      {
        descriptionUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          descriptionUpdatedField.value.value = e.value;
        }
      }
      break;

    case "all_task_completed_date":
      {
        allTaskCompletedDateUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          allTaskCompletedDateUpdatedField.value.value = e.value;
        }
      }
      break;

    case "review_completed_date":
      {
        reviewCompletedDateUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          reviewCompletedDateUpdatedField.value.value = e.value;
        }
      }
      break;

    case "document_received_date":
      {
        documentReceivedDateUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          documentReceivedDateUpdatedField.value.value = e.value;
        }
      }
      break;

    case "currency":
      {
        currenciesUpdatedField.value.value = e.value;
      }
      break;

    case "loan_department":
      {
        loanDepartmentsUpdatedField.value.value = e.value;
      }
      break;

    case "loan_progress_type":
      {
        loanProgressTypeUpdatedField.value.value = e.value;
      }
      break;

    case "loan_type":
      {
        loanTypeUpdatedField.value.value = e.value;
      }
      break;

    case "reported_by":
      {
        reportedByUpdatedField.value.value = e.value;
      }
      break;

    case "responsible_by":
      {
        responsibleByUpdatedField.value.value = e.value;
      }
      break;

    case "result_consideration":
      {
        resultConsiderationUpdatedField.value.isNull = e.isNull;
        if (e.value !== undefined) {
          resultConsiderationUpdatedField.value.value = e.value;
        }
      }
      break;
  }
}

async function handleUpdatedFormFieldsSubmit(e: any) {
  isUpdating.value = true;
  try {
    const resUpdated = await $ppFetch<Response<any>>(
      apiPath.loan.updateOne + "/" + idActiveUpdated.value,
      {
        ignoreResponseError: true,
        method: "PUT",
        body: {
          los_document_number: e.los_document_number,
          ...(e.document_number && {
            document_number: e.document_number,
          }),
          ...(offeredByUpdatedField.value.isNull
            ? {
                clear_offered_by: true,
              }
            : {
                ...(e.offered_by && {
                  offered_by: e.offered_by,
                }),
              }),
          ...(elseOfferedByUpdatedField.value.isNull
            ? {
                clear_else_offered_by: true,
              }
            : {
                ...(e.else_offered_by && {
                  else_offered_by: e.else_offered_by,
                }),
              }),
          loan_target: e.loan_target,
          loan_amount: e.loan_amount,
          ...(e.review_type && {
            review_type: e.review_type.id,
          }),
          ...(descriptionUpdatedField.value.isNull
            ? {
                clear_description: true,
              }
            : {
                ...(e.description && {
                  description: e.description,
                }),
              }),
          ...(allTaskCompletedDateUpdatedField.value.isNull
            ? {
                clear_all_task_completed_date: true,
              }
            : {
                ...(e.all_task_completed_date && {
                  all_task_completed_date: dayjs
                    .utc(e.all_task_completed_date)
                    .second(0)
                    .format(dateStr.dbDatetimeWithoutSecondSlash),
                }),
              }),

          ...(reviewCompletedDateUpdatedField.value.isNull
            ? {
                clear_review_completed_date: true,
              }
            : {
                ...(e.review_completed_date && {
                  review_completed_date: dayjs
                    .utc(e.review_completed_date)
                    .second(0)
                    .format(dateStr.dbDatetimeWithoutSecondSlash),
                }),
              }),

          ...(documentReceivedDateUpdatedField.value.isNull
            ? {
                clear_document_received_date: true,
              }
            : {
                ...(e.document_received_date && {
                  document_received_date: dayjs
                    .utc(e.document_received_date)
                    .second(0)
                    .format(dateStr.dbDatetimeWithoutSecondSlash),
                }),
              }),
          ...(e.currency && {
            currency_id: e.currency.id,
          }),
          ...(e.loan_department && {
            loan_department_id: e.loan_department.id,
          }),
          ...(e.loan_progress_type && {
            loan_progress_type_id: e.loan_progress_type.id,
          }),
          ...(e.loan_type && {
            loan_type_id: e.loan_type.id,
          }),
          ...(e.reported_by && {
            reported_by_id: e.reported_by.id,
          }),
          ...(e.responsible_by && {
            responsible_by_id: e.responsible_by.id,
          }),
          ...(resultConsiderationUpdatedField.value.isNull
            ? {
                clear_result_consideration: true,
              }
            : {
                ...(e.result_consideration && {
                  result_consideration_id: e.result_consideration.id,
                }),
              }),
        },
      },
    );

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
      dataTableFilters.value = {
        ...dataTableFiltersCurrent,
      };
    } else {
      addToast(JSON.stringify(resUpdated.errors), "error");
    }
  } finally {
    isUpdating.value = false;
  }
}

function handleUpdatedFormOnUpdatingData(e: any) {
  idActiveUpdated.value = data.value[e]?.id || "";
  const responsibleBy = mutatedUserSelectors.value?.find(
    (selector) => selector.id === data.value[e]?.responsible_by_id,
  );
  const reportedBy = mutatedUserSelectors.value?.find(
    (selector) => selector.id === data.value[e]?.reported_by_id,
  );
  const loanDepartment = loanDepartmentSelectors.value?.data.find(
    (selector) => selector.id === data.value[e]?.loan_department_id,
  );
  const loanProgress = loanProgressTypeSelectors.value?.data.find(
    (selector) => selector.id === data.value[e]?.loan_progress_type_id,
  );
  const resultConsideration = loanProgressTypeSelectors.value?.data.find(
    (selector) => selector.id === data.value[e]?.result_consideration_id,
  );
  const currency = currencySelectors.value?.data.find(
    (selector) => selector.id === data.value[e]?.currency_id,
  );
  const loanType = loanTypeSelectors.value?.data.find(
    (selector) => selector.id === data.value[e]?.loan_type_id,
  );
  const reviewType = reviewTypeSelectors.value?.find(
    (selector) => selector.id === data.value[e]?.review_type,
  );

  losDocumentNumberUpdatedField.value.value = data.value[e]?.los_document_number || "";
  documentNumberUpdatedField.value.value = data.value[e]?.document_number || "";
  responsibleByUpdatedField.value.value = responsibleBy || "";
  responsibleByUpdatedField.value.options = mutatedUserSelectors.value || [];
  loanDepartmentsUpdatedField.value.value = loanDepartment || "";
  loanDepartmentsUpdatedField.value.options = loanDepartmentSelectors.value?.data || [];
  documentReceivedDateUpdatedField.value.value = data.value[e]?.document_received_date
    ? dayjs.utc(data.value[e]?.document_received_date).toDate()
    : "";
  reviewTypeUpdatedField.value.value = reviewType || "";
  reviewTypeUpdatedField.value.options = reviewTypeSelectors.value || [];
  documentFileUpdatedField.value.defaultValue = data.value[e]?.file_path || "";
  documentFileUpdatedField.value.additionValue = data.value[e];
  offeredByUpdatedField.value.value = data.value[e]?.offered_by || "";
  elseOfferedByUpdatedField.value.value = data.value[e]?.else_offered_by || "";

  currenciesUpdatedField.value.value = currency || "";
  currenciesUpdatedField.value.options = currencySelectors.value?.data || [];

  loanTypeUpdatedField.value.value = loanType || "";
  loanTypeUpdatedField.value.options = loanTypeSelectors.value?.data || [];

  loanTargetUpdatedField.value.value = data.value[e]?.loan_target || "";
  loanAmountUpdatedField.value.value = data.value[e]?.loan_amount || "";
  reviewCompletedDateUpdatedField.value.value = data.value[e]?.review_completed_date
    ? dayjs.utc(data.value[e]?.review_completed_date).toDate()
    : "";
  loanProgressTypeUpdatedField.value.value = loanProgress || "";
  loanProgressTypeUpdatedField.value.options = loanProgressTypeSelectors.value?.data || [];
  resultConsiderationUpdatedField.value.value = resultConsideration || "";
  resultConsiderationUpdatedField.value.options = loanProgressTypeSelectors.value?.data || [];
  reportedByUpdatedField.value.value = reportedBy || "";
  reportedByUpdatedField.value.options = mutatedUserSelectors.value || [];
  reviewCompletedDateUpdatedField.value.value = data.value[e]?.review_completed_date
    ? dayjs.utc(data.value[e]?.review_completed_date).toDate()
    : "";
  allTaskCompletedDateUpdatedField.value.value = data.value[e]?.all_task_completed_date
    ? dayjs.utc(data.value[e]?.all_task_completed_date).toDate()
    : "";
  descriptionUpdatedField.value.value = data.value[e]?.description || "";
}

function handleUpdatedFormOnHidden(e: any) {
  losDocumentNumberUpdatedField.value.value = "";
  documentNumberUpdatedField.value.value = "";
  responsibleByUpdatedField.value.value = "";
  responsibleByUpdatedField.value.options = [];
  loanDepartmentsUpdatedField.value.value = "";
  loanDepartmentsUpdatedField.value.options = [];
  documentReceivedDateUpdatedField.value.value = "";
  reviewTypeUpdatedField.value.value = "";
  reviewTypeUpdatedField.value.options = [];
  documentFileUpdatedField.value.defaultValue = "";
  documentFileUpdatedField.value.additionValue = undefined;
  documentFileUpdatedField.value.isNull = false;
  offeredByUpdatedField.value.value = "";
  offeredByUpdatedField.value.isNull = false;
  elseOfferedByUpdatedField.value.value = "";
  offeredByUpdatedField.value.isNull = false;

  currenciesUpdatedField.value.value = "";
  currenciesUpdatedField.value.options = [];

  loanTypeUpdatedField.value.value = "";
  loanTypeUpdatedField.value.options = [];

  loanTargetUpdatedField.value.value = "";
  loanAmountUpdatedField.value.value = "";
  reviewCompletedDateUpdatedField.value.value = "";
  loanProgressTypeUpdatedField.value.value = "";
  loanProgressTypeUpdatedField.value.options = [];
  resultConsiderationUpdatedField.value.value = "";
  resultConsiderationUpdatedField.value.options = [];
  resultConsiderationUpdatedField.value.isNull = false;
  reportedByUpdatedField.value.value = "";
  reportedByUpdatedField.value.options = [];
  reviewCompletedDateUpdatedField.value.value = "";
  reviewCompletedDateUpdatedField.value.isNull = false;
  allTaskCompletedDateUpdatedField.value.value = "";
  allTaskCompletedDateUpdatedField.value.isNull = false;
  descriptionUpdatedField.value.value = "";
  descriptionUpdatedField.value.isNull = false;
}

async function handleDeleteOne(index: number) {
  const res = await $ppFetch<Response<any>>(apiPath.loan.delete + "?id=" + data.value[index]?.id, {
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
    apiPath.loan.delete +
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

async function handleDeleteOneForever(index: number) {
  const res = await $ppFetch<Response<any>>(
    apiPath.loan.delete + "/forever?id=" + data.value[index]?.id,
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

async function handleDeleteAllForever(indexes: number[]) {
  const ids = data.value.filter((_, index) => indexes.includes(index)).map((value) => value.id);
  const res = await $ppFetch<Response<any>>(
    apiPath.loan.delete +
      "/forever" +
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

function handleExportXlsxTableData() {
  exportTableToExcelFromJson(data.value);
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "loans", url: "/management/loans" },
  ]),
);
</script>
<template>
  <PreLoad>
    <Popover ref="isOnConfirmSendingPopperOpen">
      <div class="w-[7rem] text-sm font-bold">
        <div class="title">Send this loan for processing.</div>
        <button
          @click="handleOnConfirmSending"
          class="bg-[var(--default-success)] py-1 mt-2 px-2 w-auto rounded text-white flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
        >
          Confirm
        </button>
      </div>
    </Popover>
    <Drawer
      v-model:visible="isDisplayingProgresses"
      header="Progresses"
      class="!w-[30rem] drawer-progresses"
    >
      <Timeline
        :value="loanProgressTypeShowing?.data || []"
        align="alternate"
        class="w-full md:w-80"
      >
        <template #marker="slotProps">
          <span
            class="flex w-8 h-8 items-center justify-center rounded-full z-10 shadow-sm border border-solid border-[#e2e8f0]"
          >
            <Icon
              icon="mdi:check-bold"
              class="flex text-[var(--default-success)]"
              v-if="slotProps.item.is_approved === LoanApprovalStatus.APPROVED"
            />
            <Icon
              icon="mdi:times"
              class="flex text-[var(--default-failed)]"
              v-if="slotProps.item.is_approved === LoanApprovalStatus.REJECTED"
            />
            <Icon
              icon="weui:time-filled"
              class="flex text-[var(--default-warning)]"
              v-if="slotProps.item.is_approved === LoanApprovalStatus.PENDING"
              height="none"
              :style="{ width: '24px', height: '24px' }"
            />
            <Icon
              icon="rivet-icons:question-mark-solid"
              v-if="!slotProps.item.is_approved"
              height="none"
              :style="{ width: '24px', height: '24px' }"
            />
          </span>
        </template>
        <template #content="slotProps">
          {{ slotProps.item.name }}
        </template>
      </Timeline>
    </Drawer>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <DataTable
      create-form-title="Create loan"
      update-form-title="Update loan"
      :create-form="{
        form: { class: `grid grid-cols-2 gap-3 md-grid-cols-3 md:gap-3` },
        dialog: { style: { width: '850px' } },
      }"
      :update-form="{
        form: { class: `grid grid-cols-2 gap-3 md-grid-cols-3 md:gap-3` },
        dialog: { style: { width: '850px' } },
      }"
      :childTables="[{ accessor: 'roles', type: 'array', columns: ['name'] }]"
      :rows="data"
      :rowStatus
      :columns="loanColumns"
      :totalCount="totalCountLoans"
      v-model:globalSearch="globalSearch"
      @globalSearchSubmit="handleGlobalSearchSubmit"
      :fieldsFilter="[
        documentNumberFieldFilter,
        losDocumentNumberFieldFilter,
        offeredByFieldFilter,
        elseOfferedByFieldFilter,
        loanTargetFieldFilter,
        loanAmountFieldFilter,
        reviewTypeFieldFilter,
        descriptionFieldFilter,
        allTaskCompletedDateBetweenFieldFilter,
        reviewCompletedDateBetweenFieldFilter,
        documentReceivedDateBetweenFieldFilter,
        createdAtBetweenFieldFilter,
        updatedAtBetweenFieldFilter,
      ]"
      :fieldsSort="[
        descriptionFieldSort,
        documentNumberFieldSort,
        offeredByFieldSort,
        elseOfferedByFieldSort,
        loanAmountFieldSort,
        loanTargetFieldSort,
        losDocumentNumberFieldFieldSort,
        reviewTypeFieldSort,
        allTaskCompletedDateFieldSort,
        reviewCompletedDateFieldSort,
        documentReceivedDateFieldSort,
        loanAmountFieldSort,
        loanTargetFieldSort,
        createdAtFieldSort,
        updatedAtFieldSort,
      ]"
      :numberOfRowPerPage
      :currentPage
      v-model:isCreatedDialogOpen="isCreatedDialogOpen"
      v-model:isUpdatedDialogOpen="isUpdatedDialogOpen"
      :createdFormGroupFields="[
        {
          name: $t(_.capitalize('General')),
          fieldList: [
            loanDepartmentsCreatedField,
            documentNumberCreatedField,
            responsibleByCreatedField,
            losDocumentNumberCreatedField,
            documentReceivedDateCreatedField,
            // permissionCreatedField,
            reviewTypeCreatedField,
            documentFileCreatedField,
          ],
        },
        {
          name: $t(_.capitalize('Customer details and Offer')),
          fieldList: [
            offeredByCreatedField,
            elseOfferedByCreatedField,
            loanTypeCreatedField,
            currenciesCreatedField,
            loanTargetCreatedField,
            loanAmountCreatedField,
          ],
        },
        {
          name: $t(_.capitalize('Document progress')),
          fieldList: [
            reviewCompletedDateCreatedField,
            // loanProgressTypeCreatedField,
            allTaskCompletedDateCreatedField,
            reportedByCreatedField,
            descriptionCreatedField,
            // resultConsiderationCreatedField,
          ],
        },
      ]"
      :updatedFormGroupFields="[
        {
          name: 'General',
          fieldList: [
            loanDepartmentsUpdatedField,
            documentNumberUpdatedField,
            responsibleByUpdatedField,
            losDocumentNumberUpdatedField,
            documentReceivedDateUpdatedField,
            // permissionUpdatedField,
            reviewTypeUpdatedField,
            documentFileUpdatedField,
          ],
        },
        {
          name: 'Customer details and Offer',
          fieldList: [
            offeredByUpdatedField,
            elseOfferedByUpdatedField,
            loanTypeUpdatedField,
            currenciesUpdatedField,
            loanTargetUpdatedField,
            loanAmountUpdatedField,
          ],
        },
        {
          name: 'Document progress',
          fieldList: [
            reviewCompletedDateUpdatedField,
            // loanProgressTypeUpdatedField,
            allTaskCompletedDateUpdatedField,
            reportedByUpdatedField,
            descriptionUpdatedField,
            // resultConsiderationUpdatedField,
          ],
        },
      ]"
      :createdFormSchema="createdLoanSchema"
      :updatedFormSchema="updatedLoanSchema"
      @exportXlsxTableData="handleExportXlsxTableData"
      @createdFormOnUpdatingData="handleCreatedFormOnUpdatingData"
      @createdFormFieldsChange="handleCreatedFormFieldsChange"
      @createdFormFieldsSubmit="handleCreatedFormFieldsSubmit"
      @createdFormOnHidden="handleCreatedFormOnHidden"
      @updatedFormFieldsChange="handleUpdatedFormFieldsChange"
      @updatedFormFieldsSubmit="handleUpdatedFormFieldsSubmit"
      @updatedFormOnHidden="handleUpdatedFormOnHidden"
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
      :disabled-deleting-forever="!isRoleAllowed"
      :is-creating
      :is-updating
    />
  </PreLoad>
</template>
