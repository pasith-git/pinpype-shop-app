<script setup lang="tsx">
import type { DynamicField } from "~/types/field";
import DynamicForm from "./form/DynamicForm.vue";
import { commentLoanApprovalSchema } from "~/schemas/loanApproval.schema";
import { Icon } from "@iconify/vue";
import { LoanApprovalStatus } from "~/interfaces/models/loanApproval.model";
import type LoanApproval from "~/interfaces/models/loanApproval.model";

type LoanOverviewApprovalType = {
  loanApprovalData: LoanApproval;
};

const props = defineProps<LoanOverviewApprovalType>();

const emits = defineEmits(["approval-event"]);

const documentFileField = ref<DynamicField>({
  name: "document_file",
  type: "file",
  label: "ປ້ອນເອກະສານແນບ",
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

function handleChange(e: any) {
  switch (e.name) {
    case "comment":
      {
        commentField.value.value = e.value;
      }
      break;
    case "document_file":
      {
        documentFileField.value.value = e.value;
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
  emits("approval-event", {
    id: props.loanApprovalData.id,
    name: "approve",
    status: inputLoanApprovalStatus.value,
    comment: commentField.value.value,
    document_file: documentFileField.value.value,
  });
}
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
          '!bg-[var(--default-failed)]':
            inputLoanApprovalStatus == LoanApprovalStatus.REJECTED ||
            inputLoanApprovalStatus == LoanApprovalStatus.REVERTED,
        }"
      >
        Confirm
      </button>
    </div>
  </Popover>
  <DynamicForm
    :schema="commentLoanApprovalSchema"
    @input-change="handleChange"
    class="mt-0"
    :fieldList="[documentFileField, commentField]"
    :dynamicFormLayoutAttrs="{
      class: `grid grid-cols-1 gap-1 md-grid-cols-1 md:gap-x-3`,
    }"
  >
  </DynamicForm>
  <div class="flex mt-2 gap-2">
    <button
      @click="(e) => confirmPopperToggle(e, LoanApprovalStatus.APPROVED)"
      class="py-1 px-1 bg-[var(--default-blue)] rounded text-white w-full flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
    >
      <Icon icon="mdi:check-bold" class="flex mr-1 items" />
      <span>ອະນຸມັດ</span>
    </button>
    <button
      @click="(e) => confirmPopperToggle(e, LoanApprovalStatus.REVERTED)"
      class="p-1 px-1 rounded w-full border border-solid border-[#d8d8d8] flex justify-center items-center hover:bg-[var(--default-failed)] hover:text-white transition-all"
    >
      <Icon icon="tdesign:rollback" class="flex mr-1 items" />
      <span>ສົ່ງຄືນ</span>
    </button>
    <button
      @click="(e) => confirmPopperToggle(e, LoanApprovalStatus.REJECTED)"
      class="p-1 px-1 rounded w-full border border-solid border-[#d8d8d8] flex justify-center items-center hover:bg-[var(--default-failed)] hover:text-white transition-all"
    >
      <Icon icon="mdi:times" class="flex mr-1 items" />
      <span>ປະຕິເສດ</span>
    </button>
  </div>
</template>
