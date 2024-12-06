<script setup lang="ts">
import { Icon } from "@iconify/vue";
import PreLoad from "~/components/PreLoad.vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import { usePreAuthStore } from "~/store/preAuth";
import { useToast } from "@/lib/toast/useToast";
import { RoleSystem } from "~/interfaces/models/role.model";
import type DataTableFilter from "~/types/dataTableFilter";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import type Response from "~/interfaces/models/response.model";
import type LoanApproval from "~/interfaces/models/loanApproval.model";
import { apiPath } from "~/constants/api.constant";
import { dateStr } from "~/constants/feature.constant";
import dayjs from "dayjs";
import { createColumnHelper } from "@tanstack/vue-table";
import { h } from "vue";
import Null from "~/components/feature/Null.vue";
import FileIcon from "~/components/FileIcon.vue";
import Checkbox from "primevue/checkbox";
import Column from "primevue/column";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import type { DynamicField } from "~/types/field";
import { LoanApprovalStatus } from "@/interfaces/models/loanApproval.model";
import DynamicForm from "~/components/form/DynamicForm.vue";
import _, { first } from "lodash";
import Paginator from "primevue/paginator";
import Dropdown from "primevue/dropdown";
import type { DataTablePageEvent } from "primevue/datatable";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import Card from "primevue/card";
import ScrollPanel from "primevue/scrollpanel";
import { useRequestHeaders } from "#app";

const preAuthStore = usePreAuthStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const isRoleAllowed = computed(() =>
  hasAtLeastOnePermissionOrRole(
    [RoleSystem.SUPERADMIN],
    preAuth.activeUser.value?.role_names || [],
  ),
);

const dataTableFilters = ref<DataTableFilter>({
  filter_like_by_status: LoanApprovalStatus.PENDING,
  limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

let xTotalLengthHeader = ref("");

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
      xTotalLengthHeader.value = context.response.headers.get("X-total-length");
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountLoanApprovals.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountLoanApprovals.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError() {
      rowStatus.value = "not found";
    },
    onRefresh() {
      loanApprovalRefresh();
    },
  }),
);

watch(dataTableFilters, () => {
  loanApprovalRefresh();
});

const { data: loanProgressType } = useAsyncData(`loanProgressType`, () =>
  $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

const statusSelectors = ref(
  Object.values(LoanApprovalStatus).map((v) => ({
    id: v,
    label: v,
  })),
);

const currentPage = ref(1);

const data = computed(() => {
  const result = (loanApprovalData.value?.data || []).map((value, index) => ({
    no: dataTableFilters.value.limit
      ? (index + 1 + (currentPage.value - 1) * dataTableFilters.value.limit).toString()
      : (index + 1).toString(),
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
  columnHelper.accessor("loan.document_number", {
    id: "document_number",
    cell: (info) => info.getValue(),
    header: "Document number",
    footer: (props) => props.column.id,
  }),
  columnHelper.accessor("status", {
    id: "status",
    cell: (info) => info.getValue(),
    header: "Status",
    footer: (props) => props.column.id,
  }),
  // columnHelper.accessor("readable_approve_completed_date", {
  //   id: "readable_approve_completed_date",
  //   cell: (info) => info.getValue() || h(Null),
  //   header: "Approve completed date",
  //   footer: (props) => props.column.id,
  // }),
  // columnHelper.accessor("file_path", {
  //   id: "file_path icon",
  //   cell: (info) => {
  //     return info.getValue()
  //       ? h(FileIcon, { filePath: info.getValue() || "", data: info.row.original })
  //       : h(Null);
  //   },
  //   header: "Document file",
  //   footer: (props) => props.column.id,
  // }),
  // columnHelper.accessor("is_deleted", {
  //   id: "is_deleted",
  //   cell: (info) => info.getValue() || h(Null),
  //   header: () => "Is deleted",
  //   footer: (props) => props.column.id,
  // }),
  // columnHelper.accessor("readable_created_at", {
  //   id: "readable_created_at",
  //   cell: (info) => info.getValue(),
  //   header: () => "Created at",
  //   footer: (props) => props.column.id,
  // }),
  // columnHelper.accessor("readable_updated_at", {
  //   id: "readable_updated_at",
  //   cell: (info) => info.getValue(),
  //   header: () => "Updated at",
  //   footer: (props) => props.column.id,
  // }),
];

const loanApprovalColumns = ref([...mainColumns]);

watch(rowStatus, () => {
  loanApprovalColumns.value = [
    // ...(rowStatus.value === "found" ? [expandColumn] : []),
    ...(rowStatus.value === "found" ? [selectColumn] : []),
    ...mainColumns,
  ];
});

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

const commentFieldFilter = ref<DynamicField>({
  name: "filter_like_by_comment",
  type: "string",
  label: "Comment",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Comment",
    class: "h-[40px]",
  },
});

const approveCompletedDateBetweenFieldFilter = ref<DynamicField>({
  name: "filter_date_time_between_by_approve_completed_date",
  type: "date",
  label: "Approve completed date",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    showTime: true,
    selectionMode: "range",
    placeholder: "Approve completed date (between)",
    class: "h-[40px]",
  },
});

const commentFieldSort = ref<DynamicField>({
  name: "sort_by_comment",
  type: "sort",
  label: "Comment",
  value: "",
});

const approveCompletedDateFieldSort = ref<DynamicField>({
  name: "sort_approve_completed_date",
  type: "sort",
  label: "Approve completed date",
  value: "",
});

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

  numberOfRowPerPage.value = e === "ALL" ? parseInt(totalCountLoanApprovals.value) : e;
  dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent);
}

function handlePaginationChange(e: any) {
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    offset: (e - 1) * numberOfRowPerPage.value,
  }) as any;
  currentPage.value = e;
}

function handleFieldFilterChange(e: any) {
  switch (e.name) {
    case "filter_like_by_comment":
      {
        commentFieldFilter.value.value = e.value;
      }
      break;
    case "filter_date_time_between_by_approve_completed_date":
      {
        approveCompletedDateBetweenFieldFilter.value.value = e.value;
      }
      break;
  }
}

function handleResetFilters(e: any) {
  commentFieldFilter.value.value = "";
  approveCompletedDateBetweenFieldFilter.value.value = "";

  commentFieldSort.value.value = "";
  approveCompletedDateFieldSort.value.value = "";

  globalSearch.value = "";

  dataTableFilters.value = {
    limit: 10,
  };
}

function handleFilterSubmit(e: any) {
  const approveCompletedDateBetween =
    e.filter_date_time_between_by_approve_completed_date &&
    e.filter_date_time_between_by_approve_completed_date.length === 2
      ? [
          dayjs
            .utc(e.filter_date_time_between_by_approve_completed_date[0])
            .second(0)
            .format(dateStr.dbDatetime),
          dayjs
            .utc(e.filter_date_time_between_by_approve_completed_date[1])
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
    ...(approveCompletedDateBetween && {
      filter_date_time_between_by_approve_completed_date: approveCompletedDateBetween,
    }),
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

function handleFieldSortChange(e: any) {
  switch (e.name) {
    case "sort_by_comment":
      {
        commentFieldSort.value.value = e.value;
      }
      break;
    case "sort_approve_completed_date":
      {
        approveCompletedDateFieldSort.value.value = e.value;
      }
      break;
  }
}

function handleSortSubmit(e: any) {
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    ...e,
  }) as any;
}

// const totalRows = ref(xTotalLengthHeader.value !== "0" ? xTotalLengthHeader.value || 0 : 0);

const currentPagePrime = ref(0);
const limitPrime = ref(10);

const onPageChange = (event: DataTablePageEvent) => {
  currentPagePrime.value = event.page;
  // dataTableFilters.value.limit = event.rows;
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    limit: limitPrime.value,
    offset: event.page * limitPrime.value,
  });
  console.log(event);
  // console.log(dataTableFilters.value);
};

const currentFirst = computed(() => currentPagePrime.value * limitPrime.value + 1);
const currentLast = computed(() =>
  Math.min((currentPagePrime.value + 1) * limitPrime.value, Number(xTotalLengthHeader.value)),
);

function onRowsChange(e: any) {
  currentPage.value = 0;
  limitPrime.value = e.value;
  dataTableFilters.value.limit = e.value;
  console.log(e.value);
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/management/home", onlyIcon: "ic:baseline-home" },
    { name: "loan pending approvals", url: "/management/loan-pending-approvals" },
  ]),
);

const selectedProduct = ref();

watchEffect(() => {
  // console.log(selectedProduct.value);
  // console.log(totalCountLoanApprovals.value);
  // console.log(currentPage.value);
  // console.log(dataTableFilters.value.limit);
});
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <!-- <pre>{{ data }}</pre> -->
    <DataTable
      create-form-title=""
      update-form-title=""
      :rows="data"
      :rowStatus
      :columns="loanApprovalColumns"
      :totalCount="totalCountLoanApprovals"
      v-model:globalSearch="globalSearch"
      @globalSearchSubmit="handleGlobalSearchSubmit"
      :fieldsFilter="[commentFieldFilter, approveCompletedDateBetweenFieldFilter]"
      :fieldsSort="[commentFieldSort, approveCompletedDateFieldSort]"
      :numberOfRowPerPage
      :currentPage
      @pageSelectionChange="handlePageSelectionChange"
      @paginationChange="handlePaginationChange"
      @fieldFilterChange="handleFieldFilterChange"
      @resetFilters="handleResetFilters"
      @filterSubmit="handleFilterSubmit"
      @fieldSortChange="handleFieldSortChange"
      @sortSubmit="handleSortSubmit"
      :disabled-deleting-forever="!isRoleAllowed"
    />

    <!-- <div class="flex flex-col md:flex-row gap-8 m-2">
      <div class="md:w-[70%]">
        <InputGroup class="max-h-[40px] max-w-[500px] mb-5">
          <InputText
            placeholder="Global search... (Hit the enter key)"
            v-model="globalSearch"
            @keyup.enter="handleGlobalSearchSubmit"
          />
          <InputGroupAddon
            class="!p-0 !bg-[#f7a10e] !min-w-[3.5rem] hover:!bg-[#e9970b] transition-all"
          >
            <button
              class="flex w-full h-full items-center justify-center text-white"
              @click="handleGlobalSearchSubmit"
            >
              <Icon icon="fa-solid:search" />
            </button>
          </InputGroupAddon>
        </InputGroup>

        <Card class="drop-shadow-lg h-fit">
          <template #content>
            <DataTable
              v-model:selection="selectedProduct"
              :value="data"
              dataKey="id"
              :paginator="true"
              :rows="limitPrime"
              :total-records="Number(xTotalLengthHeader)"
              selectionMode="single"
              :metaKeySelection="false"
              @page="onPageChange"
              paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
            >
              <Column field="loan.document_number" :header="$t('Document number')"></Column>
              <Column field="status" :header="$t('Status')"></Column>
              <Column field="approved_by_id" :header="$t('Approved by')"></Column>
              <Column field="loan_progress_type_id" :header="$t('Loan progress types')"></Column>
              <template #paginatorstart>
                <span class="font-bold">
                  ສະແດງ {{ currentFirst }} - {{ currentLast }} ແຖວ ຈາກທັງໝົດ
                  {{ Number(xTotalLengthHeader) }} ແຖວ
                </span>
              </template>
              <template #paginatorend>
                <Dropdown
                  v-model="limitPrime"
                  :options="[4, 10, 20]"
                  @change="onRowsChange"
                  placeholder="Rows per page"
                />
              </template>
            </DataTable>
          </template>
        </Card>
      </div>
      <div class="drop-shadow-2xl">
        <section class="font-bold text-2xl text-center mb-3">
          {{ $t("Document number") }} :
          <span class="text-red-600">{{ selectedProduct?.loan?.document_number }}</span>
        </section>
        <section class="">
          <div v-for="(item, idx) in loanProgressType?.data" :key="idx" class="py-2">
            <span
              class="font-semibold flex items-center mb-2"
              :class="{
                'text-green-600 font-bold italic':
                  item.order_number < selectedProduct?.loan_progress_type?.order_number,
                'text-orange-600 font-bold italic':
                  item.order_number == selectedProduct?.loan_progress_type?.order_number &&
                  selectedProduct?.status === 'PENDING',
              }"
            >
              <Icon
                :icon="
                  [
                    item.order_number < selectedProduct?.loan_progress_type?.order_number
                      ? 'fluent-color:checkmark-circle-48'
                      : '',
                    item.order_number == selectedProduct?.loan_progress_type?.order_number &&
                    selectedProduct?.status === 'PENDING'
                      ? 'svg-spinners:clock'
                      : 'line-md:downloading-loop',
                  ].find((icon: any) => icon) ?? ''
                "
                size="1.5em"
                class="mr-2"
              />
              {{ item.name }}
            </span>
            <div class="flex items-center gap-x-2 ml-8" v-for="i in 2">
              <Avatar
                class="mb-2"
                image="https://primefaces.org/cdn/primevue/images/organization/walter.jpg"
                size="xlarge"
              />
              <div>Committee uuuuuuuuuuuuuu</div>
            </div>
          </div>
        </section>
      </div>
    </div> -->
  </PreLoad>
</template>

<style scoped></style>
