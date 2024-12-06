<script setup lang="ts">
import dayjs from "@/helpers/dayjs.helper";
import { Icon } from "@iconify/vue";
import Divider from "primevue/divider";
import Popover from "primevue/popover";
import type Loan from "~/interfaces/models/loan.model";
import { LoanApprovalStatus } from "~/interfaces/models/loanApproval.model";
import type LoanConsideration from "~/interfaces/models/loanConsideration.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type { DynamicField } from "~/types/field";
import Tooltip from "./tooltips/Tooltip.vue";
import Null from "./feature/Null.vue";

type ApprovalCardProps = {
  data: Loan;
};

const router = useRouter();

const emits = defineEmits(["approval-card-event"]);

const props = defineProps<ApprovalCardProps>();
const data = toRef(props, "data");

const documentFileField = ref<DynamicField>({
  name: "document_file",
  type: "file",
  label: "Attachment loan approval file",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Document file",
    label: "name",
    class: "h-[40px]",
  },
});

const commentField = ref<DynamicField>({
  name: "comment",
  type: "textarea",
  label: "Comment",
  disableLabel: true,
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Comment",
    class: "h-[100px]",
  },
});

function handleCommentChange(e: any) {
  switch (e.name) {
    case "comment":
      {
        commentField.value.value = e.value;
      }
      break;
  }
}

const isOnConfirmPopperOpen = ref();

const inputLoanApprovalStatus = ref("");

const confirmPopperToggle = (event: any, status: string) => {
  inputLoanApprovalStatus.value = status;
  isOnConfirmPopperOpen.value.toggle(event);
};

function handleOnConfirm() {
  isOnConfirmPopperOpen.value.hide();
  emits("approval-card-event", {
    id: data.value.id,
    name: "approve",
    value: inputLoanApprovalStatus.value,
    comment: commentField.value.value,
    document_file: documentFileField.value.value,
  });
}

function handleOnDisplayingProgresses() {
  emits("approval-card-event", { name: "display-progress", value: data.value, isDisplayed: true });
}

const isEyePlusHovered = ref(false);
</script>
<template>
  <Popover ref="isOnConfirmPopperOpen">
    <div class="w-[7rem] text-sm font-bold">
      <div class="title">Are you sure?</div>
      <button
        @click="handleOnConfirm"
        class="py-1 mt-2 px-2 w-auto rounded text-white flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
        :class="{
          '!bg-[var(--default-success)]': inputLoanApprovalStatus == LoanApprovalStatus.APPROVED,
          '!bg-[var(--default-failed)]': inputLoanApprovalStatus == LoanApprovalStatus.REJECTED,
        }"
      >
        Confirm
      </button>
    </div>
  </Popover>
  <div
    class="approval-card flex flex-col relative rounded-md border border-solid border-[#d8d8d8] transition-all h-full"
    :class="{ 'border-blue-600': isEyePlusHovered }"
    v-if="Object.values(data).length > 0"
  >
    <div class="header p-4">
      <div class="title flex justify-between items-end leading-none whitespace-nowrap gap-x-2">
        <span class="title-name font-bold text-lg leading-none truncate">{{
          data.document_number
        }}</span>
        <span
          class="tracking-date text-sm leading-none text-[var(--default-semi-text)] font-bold"
          >{{ dayjs().to(dayjs.utc(data.created_at)) }}</span
        >
      </div>
    </div>
    <Divider class="!my-0" />
    <div class="body p-4 pb-0 relative">
      <button
        @mouseover="isEyePlusHovered = true"
        @mouseleave="isEyePlusHovered = false"
        class="flex absolute right-0 top-0 translate-x-1/2 -translate-y-1/2 p-1.5 bg-white rounded-50 border border-solid border-[#d8d8d8] hover:scale-130 transition-all z-20"
        :class="{ 'border-blue-600': isEyePlusHovered }"
        @click="handleOnDisplayingProgresses"
      >
        <Icon icon="mdi:eye-plus" height="none" :style="{ width: '24px', height: `24px` }" />
      </button>
      <div class="approval-details flex flex-col gap-y-3 max-h-[300px] min-h-[300px] overflow-auto">
        <div class="los truncate flex">
          <span class="mr-3 text-[var(--default-semi-text)] font-bold">ເລກ LOS:</span>
          <span class="truncate flex items-center">
            <Tooltip :content="data.los_document_number || ''">
              <span class="truncate flex items-center">
                {{ data.los_document_number }}
              </span>
            </Tooltip>
          </span>
        </div>
        <Tooltip :content="`${formatNumber(data.loan_amount)} ${data.currency?.code}` || ''">
          <div class="loan-amount truncate">
            <span class="mr-3 text-[var(--default-semi-text)] font-bold">
              {{ $t("Loan amount") }}:
            </span>
            <span class="font-bold text-lg truncate">
              {{ formatNumber(data.loan_amount) }} {{ data.currency?.code }}
            </span>
          </div>
        </Tooltip>
        <div class="sent-by truncate flex">
          <span class="mr-3 text-[var(--default-semi-text)] font-bold">{{ $t("Progress") }}:</span>
          <span class="truncate flex items-center">
            <Tooltip
              :content="data.result_loan_approval?.loan_consideration?.status || 'ດຳເນີນການ'"
            >
              <span
                class="truncate font-bold text-white rounded-sm py-1 px-1.5"
                :class="{
                  ...(data.result_loan_approval?.loan_consideration?.status !== 'APPROVED' &&
                    data.result_loan_approval?.loan_consideration?.status !== 'REJECTED' &&
                    LoanApprovalStatus.PENDING && {
                      'bg-[#F77400]': true,
                    }),
                  ...(data.result_loan_approval?.loan_consideration?.status === 'APPROVED' && {
                    'bg-[#2CC76B]': true,
                  }),
                  ...(data.result_loan_approval?.loan_consideration?.status === 'REJECTED' && {
                    'bg-[var(--default-failed)]': true,
                  }),
                }"
              >
                {{ data.result_loan_approval?.loan_consideration?.status || "ດຳເນີນການ" }}
              </span>
            </Tooltip>
          </span>
        </div>
        <div class="sent-by truncate flex">
          <span class="mr-3 text-[var(--default-semi-text)] font-bold">ຂັ້ນຕອນລ່າສຸດ:</span>
          <span class="truncate flex items-center">
            <Tooltip :content="data.latest_loan_approval?.loan_progress_type?.name || ''">
              <span class="truncate flex items-center">
                {{ data.latest_loan_approval?.loan_progress_type?.name }}
              </span>
            </Tooltip>
          </span>
        </div>
        <div class="file truncate flex">
          <span class="mr-3 text-[var(--default-semi-text)] font-bold">ເອກະສານ:</span>
          <span>
            <FileIcon
              :file-path="data.file_path"
              disable-download-popup-message
              v-if="data.file_path"
            />
            <Null v-else />
          </span>
        </div>
        <div class="reported-by truncate flex">
          <span class="mr-3 text-[var(--default-semi-text)] font-bold"
            >ວິຊາາການຜູ້ເຮັດແຈ້ງຕອບ:</span
          >
          <span class="truncate flex items-center">
            <Tooltip :content="data.reported_by?.fullname || data.reported_by?.username || ''">
              <span class="truncate flex items-center">
                {{ data.reported_by?.fullname || data.reported_by?.username }}
              </span>
            </Tooltip>
          </span>
        </div>
        <div class="responsible-by truncate flex">
          <span class="mr-3 text-[var(--default-semi-text)] font-bold">ວິຊາການຜູ້ທົບທວນ:</span>
          <span class="truncate flex items-center">
            <Tooltip :content="data.responsible_by?.fullname || data.responsible_by?.username || ''">
              <span class="truncate flex items-center">
                {{ data.responsible_by?.fullname || data.responsible_by?.username }}
              </span>
            </Tooltip>
          </span>
        </div>
        <div class="features w-full mt-4"></div>
      </div>
    </div>
    <Divider class="!my-0" />
    <div class="footer p-2 h-full">
      <div class="is-approved flex gap-x-1 h-[35px]">
        <button
          class="py-1 px-1 bg-[var(--default-blue)] rounded text-white w-full flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
          @click="router.push(`/loan-overview/${data.document_number}`)"
        >
          <span>ລາຍລະອຽດ</span>
        </button>
      </div>
    </div>
  </div>
</template>

<style>
.p-tabpanels {
  overflow: auto;
}
</style>
