<script setup lang="ts">
import Timeline from "primevue/timeline";
import Breadcrumb from "~/components/Breadcrumb.vue";
import FileIcon from "~/components/FileIcon.vue";
import PreLoad from "~/components/PreLoad.vue";
import { apiPath } from "~/constants/api.constant";
import type Loan from "~/interfaces/models/loan.model";
import { LoanApprovalStatus } from "~/interfaces/models/loanApproval.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type Response from "~/interfaces/models/response.model";
import { Icon } from "@iconify/vue";
import ReportUserLoan from "~/pages/report/ReportUserLoan.vue";

const route = useRoute();

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "loan details", url: "/loan-details" },
  ]),
);

const { $ppFetch } = useNuxtApp();

const loanProgressTypeShowing = ref<any>({});

const { data: loanProgressTypeSelectors } = useAsyncData(`loanProgressTypeSelectors`, () =>
  $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.selector, {
    ignoreResponseError: true,
    method: "get",
  }),
);

async function handleLoanApprovalDetails(id: any) {
  const loan = await $ppFetch<Response<Loan[]>>(apiPath.loan.getAll, {
    query: {
      filter_equal_by_id: id,
      include_fields: [
        "id",
        "document_number",
        "file_path",
        "loan_approvals",
        "sent_by",
        "approved_by",
      ],
    },
  });

  const sortloanProgressTypes = (loanProgressTypeList: LoanProgressType[]) => {
    return loanProgressTypeList.sort((a, b) => {
      if (a.order_number !== b.order_number) {
        return a.order_number - b.order_number;
      } else {
        return a.id - b.id;
      }
    });
  };
  loanProgressTypeShowing.value = {
    main: {
      ...(loan.data[0] || {}),
    },
    ...(loanProgressTypeSelectors.value as any),
    data: sortloanProgressTypes(
      loanProgressTypeSelectors.value?.data.map((lp) => ({
        ...lp,
        ...loan.data[0]?.loan_approvals?.find((la) => la.loan_progress_type_id === lp.id),
        is_approved: loan.data[0]?.loan_approvals?.find((la) => la.loan_progress_type_id === lp.id)
          ?.status,
      })) || [],
    ),
  };
}

onMounted(() => {
  const paramId = route.params?.id;
  if (paramId) {
    handleLoanApprovalDetails(paramId);
  }
});
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb mb-2">
      <Breadcrumb :breadcrumbList />
    </div>
    <div class="loan-details loan-details-wrapper rounded-md overflow-auto grid">
      <div class="mb-3 font-bold text-lg">
        <div class="header flex items-center">
          <span class="mr-3">{{ loanProgressTypeShowing.main?.document_number }}</span>
          <div class="file-icon" v-if="loanProgressTypeShowing.main?.file_path">
            <FileIcon
              :file-path="loanProgressTypeShowing.main?.file_path"
              disable-download-popup-message
            />
          </div>
        </div>
        <div class="body">
          <Timeline
            layout="horizontal"
            :value="loanProgressTypeShowing?.data || []"
            align="alternate"
            class="w-full overflow-auto"
          >
            <template #marker="slotProps">
              <span
                class="flex w-8 h-7 items-center justify-center rounded-full z-10 shadow-sm border border-solid border-[#e2e8f0]"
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
              <span>
                {{ slotProps.item.name }}
              </span>
            </template>
          </Timeline>
        </div>
      </div>
    </div>
  </PreLoad>
</template>
<style>
.loan-details .p-timeline {
  width: 2800px;
}
.loan-details .p-timeline-event-content:last-child {
}
</style>
