<script setup lang="tsx">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import { LoanApprovalStatus } from "@/interfaces/models/loanApproval.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import type DataTableFilter from "@/types/dataTableFilter";
import { Icon } from "@iconify/vue";
import _, { create } from "lodash";
import Drawer from "primevue/drawer";
import TabList from "primevue/tablist";
import Tabs from "primevue/tabs";
import ApprovalCard from "~/components/ApprovalCard.vue";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DataNotFound from "~/components/DataNotFound.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import LoanCard from "~/components/LoanCard.vue";
import EllipsisPagination from "~/components/pagination/EllipsisPagination.vue";
import PreLoad from "~/components/PreLoad.vue";
import TriDot from "~/components/TriDot.vue";
import { dateStr } from "~/constants/feature.constant";
import type Loan from "~/interfaces/models/loan.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type { DynamicField } from "~/types/field";
import { useI18n } from "vue-i18n";

const { t } = useI18n();
const $t = t;

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountLoans = ref("");
const numberOfRowPerPage = ref(15);

const {
  data: loanData,
  status,
  refresh: myLoanRefresh,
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
    onRefresh() {
      myLoanRefresh();
    },
  }),
);

const { data: loanProgressTypeSelectors } = useAsyncData(`loanProgressTypeSelectors`, () =>
  $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.getAll, {
    ignoreResponseError: true,
    method: "get",
  }),
);

watch(dataTableFilters, () => {
  myLoanRefresh();
});

const currentPage = ref(1);

const data = computed(() => {
  const result = (loanData.value?.data || []).map((value, index) => ({
    no: dataTableFilters.value.limit
      ? (index + 1 + (currentPage.value - 1) * dataTableFilters.value.limit).toString()
      : (index + 1).toString(),
    ...value,
    ...(value.created_at && {
      readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dbDatetimeWithoutSecond),
    }),
    // latest_loan_approval: value.loan_approvals?.reduce((prev, current) =>
    //   current.loan_progress_type.order_number > prev.loan_progress_type.order_number
    //     ? current
    //     : prev,
    // ),
    latest_loan_approval: value.loan_approvals?.length
      ? value.loan_approvals.reduce(
          (prev, current) =>
            current.loan_progress_type.order_number > prev.loan_progress_type.order_number
              ? current
              : prev,
          value.loan_approvals[0] ?? ({} as any),
        )
      : null,
    result_loan_approval: value.loan_approvals?.find(
      (v) => Object.keys(v.loan_consideration).length > 0,
    ),
    readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
    readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
  }));
  return result;
});

const globalSearchFieldFilter = ref<DynamicField>({
  name: "filter_global",
  type: "string",
  label: "Find your needs",
  value: "",
  disableLabel: true,
  inputAttributes: {
    placeholder: "Find your needs",
    class: "h-[40px] w-[350px]",
  },
});

const createdAtDateBetweenFieldFilter = ref<DynamicField>({
  name: "filter_date_time_between_by_created_at",
  type: "date",
  label: "Filter loan created at (between)",
  value: "",
  disableLabel: true,
  inputAttributes: {
    showTime: true,
    selectionMode: "range",
    placeholder: "Filter loan created at (between)",
    class: "h-[40px] w-[350px]",
  },
});

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "loan overview", url: "/loan-overview" },
  ]),
);

const loanStatus = ref(
  Object.values(LoanApprovalStatus).map((data) => ({
    name: data.toString(),
  })),
);

loanStatus.value.unshift({ name: "ALL" });

function handleApprovalTabChange(e: number) {
  let dataTableFiltersCurrent = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
  });
  const status = loanStatus.value[e]?.name;

  if (status === "ALL") {
    delete dataTableFiltersCurrent["filter_equal_by_result_consideration"];
  } else {
    dataTableFiltersCurrent = {
      ...dataTableFiltersCurrent,
      filter_equal_by_result_consideration: status,
    };
  }
  dataTableFilters.value = {
    ...dataTableFiltersCurrent,
  };
}

function handlePaginationChange(e: any) {
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    offset: (e - 1) * numberOfRowPerPage.value,
  }) as any;
  currentPage.value = e;
}

const isDisplayingProgresses = ref(false);

async function handleApprovalCardEvent(e: any) {
  switch (e.name) {
    case "approve":
      {
        const status = e.value;
        const resApproved = await $ppFetch<Response<any>>(apiPath.features.approved, {
          ignoreResponseError: true,
          method: "POST",
          body: {
            ...(status === LoanApprovalStatus.APPROVED && {
              loan_approval_id: e.id,
              status: LoanApprovalStatus.APPROVED,
            }),
            ...(status === LoanApprovalStatus.REJECTED && {
              loan_approval_id: e.id,
              status: LoanApprovalStatus.REJECTED,
            }),
            ...(e.comment && {
              comment: e.comment,
            }),
          },
        });
        if (!resApproved.errors) {
          if (e["document_file"]) {
            const formData = new FormData();
            formData.append("file", e["document_file"]);
            const resUploaded = await $ppFetch<Response<any>>(
              apiPath.file.upload + "/" + resApproved.data.id + "/approval",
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

          addToast(`${_.capitalize(status)} successfully`, "success");
          const dataTableFiltersCurrent = dataTableFilters.value;
          if (currentPage.value > 1) {
            delete dataTableFiltersCurrent["offset"];
          }
          dataTableFilters.value = {
            ...dataTableFiltersCurrent,
          };
        } else {
          addToast(JSON.stringify(resApproved.errors), "error");
        }
      }
      break;
    case "display-progress":
      {
        const baseLoan: Loan = e.value;
        const loan = await $ppFetch<Response<Loan[]>>(apiPath.loan.getAll, {
          query: {
            filter_equal_by_id: baseLoan.id,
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

        loanProgressTypeSelectors.value = {
          ...(loanProgressTypeSelectors.value as any),
          data: sortloanProgressTypes(
            loanProgressTypeSelectors.value?.data.map((lp) => ({
              ...lp,
              is_approved: loan.data[0]?.loan_approvals?.find(
                (la) => la.loan_progress_type_id === lp.id,
              )?.status,
            })) || [],
          ),
        };

        isDisplayingProgresses.value = e.isDisplayed;
      }
      break;
  }
}

function handleClear() {
  globalSearchFieldFilter.value.value = "";
  createdAtDateBetweenFieldFilter.value.value = "";

  dataTableFilters.value = {
    limit: 10,
  };
}

function handleSearch() {
  const createdAt = createdAtDateBetweenFieldFilter.value.value;
  const global = globalSearchFieldFilter.value.value;

  const createdAtBetween =
    createdAt && createdAt.length === 2
      ? [
          dayjs.utc(createdAt[0]).second(0).format(dateStr.dbDatetime),
          dayjs.utc(createdAt[1]).second(59).format(dateStr.dbDatetime),
        ].join(", ")
      : "";

  const dataTableFiltersCurrent = {
    ...dataTableFilters.value,
    ...(createdAtBetween && {
      filter_date_time_between_by_created_at: createdAtBetween,
    }),
    ...(global && {
      filter_global: global,
    }),
  };

  if (!global) {
    delete dataTableFiltersCurrent.filter_global;
  }

  if (currentPage.value > 1) {
    delete dataTableFiltersCurrent["offset"];
    currentPage.value = 1;
  }

  dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent) as any;
}

function handleFormSearchChange(e: any) {
  switch (e.name) {
    case "filter_global":
      {
        globalSearchFieldFilter.value.value = e.value;
      }
      break;
    case "filter_date_time_between_by_created_at":
      {
        createdAtDateBetweenFieldFilter.value.value = e.value;
      }
      break;
  }
}
</script>
<template>
  <PreLoad>
    <Drawer
      v-model:visible="isDisplayingProgresses"
      header="Progresses"
      class="!w-[30rem] drawer-progresses"
    >
      <Timeline
        :value="loanProgressTypeSelectors?.data || []"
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
    <div class="search-ul flex items-center gap-x-2">
      <DynamicForm
        :fieldList="[globalSearchFieldFilter, createdAtDateBetweenFieldFilter]"
        @input-change="handleFormSearchChange"
        class="mt-0"
        :dynamicFormLayoutAttrs="{
          class: `grid grid-cols-2 gap-y-2 md-grid-cols-2 md:gap-2`,
        }"
      >
      </DynamicForm>
      <div class="flex gap-x-2 h-full">
        <Button class="h-[40px] w-[70px]" size="small" severity="danger" @click="handleClear">
          <span>Clear</span>
        </Button>
        <Button size="small" severity="info" class="h-[40px] w-[70px]" @click="handleSearch">
          <span>Search</span>
        </Button>
      </div>
    </div>

    <div class="mt-5">
      <Tabs value="0" class="approval-status-tabs" @update:value="handleApprovalTabChange">
        <TabList>
          <Tab
            v-for="(status, index) in loanStatus"
            :value="index.toString()"
            :key="index"
            :pt="{ root: { class: `!pb-3 !pt-0` } }"
          >
            {{ $t(_.capitalize(status.name)) }}
          </Tab>
        </TabList>
      </Tabs>
    </div>
    <div v-if="rowStatus === 'loading'" class="mt-2 min-h-[500px] flex items-center justify-center">
      <Spinner01 />
    </div>

    <div
      class="my-tasks-approval-lists overflow-auto grid"
      v-if="rowStatus !== 'loading' && rowStatus === 'found'"
    >
      <div class="wrapper mt-5">
        <div
          class="grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-3 2xl-grid-cols-4 2xl-grid-cols-5 md:gap-x-3"
        >
          <div v-for="(loan, index) in data" :key="index">
            <LoanCard :data="loan" @approval-card-event="handleApprovalCardEvent" />
          </div>
        </div>
      </div>
      <div class="mt-5">
        <EllipsisPagination
          :currentPage
          @on-page-change="handlePaginationChange"
          :totalPages="
            Math.ceil((totalCountLoans ? parseInt(totalCountLoans) : 0) / numberOfRowPerPage)
          "
        />
      </div>
    </div>

    <div class="mt-2 min-h-[500px] flex flex-col" v-if="rowStatus === 'not found'">
      <DataNotFound class="my-auto" />
      <TriDot />
    </div>
  </PreLoad>
</template>

<style>
.approval-status-tabs .p-tab-active {
  border-color: var(--default-blue);
  color: var(--default-blue);
}

.approval-status-tabs .p-tablist-active-bar {
  background-color: var(--default-blue);
}

.drawer-progresses .p-drawer-content .p-timeline {
  margin: auto;
}
</style>
