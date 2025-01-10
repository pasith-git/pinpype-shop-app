<script setup lang="tsx">
import { Icon } from "@iconify/vue";
import dayjs from "dayjs";
import DynamicForm from "~/components/form/DynamicForm.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import { apiBpFileUploadUrl } from "~/constants/api.constant";
import { dateStr } from "~/constants/feature.constant";
import type ModificationDocument from "~/interfaces/models/modificationDocument.model";
import {
  isNotPendingAccountSchema,
  isPendingAccountSchema,
} from "~/schemas/modificationApproval.schema";
import type { DynamicField } from "~/types/field";
type ModificationApprovalDialogProps = {
  isOpen: boolean;
  data: ModificationDocument | null;
  loading: boolean;
};
const props = defineProps<ModificationApprovalDialogProps>();
const isOpen = toRef(props, "isOpen");

const emits = defineEmits(["on-update", "on-submit"]);

const isPendingAccountField = ref<DynamicField>({
  name: "is_pending_account",
  type: "checkbox",
  label: "ລໍຖ້າ ລົງບັນຊີ",
  value: false,
  disableLabel: true,
  fieldControllerAttributes: {
    class: "col-span-full flex justify-end",
  },
  inputAttributes: {
    placeholder: "ລໍຖ້າ ລົງບັນຊີ",
    class: "h-[40px]",
  },
});

const fccrefField = ref<DynamicField>({
  name: "fccref",
  type: "string",
  label: "ເລກອ້າງອີງຂອງທຸລະກຳ",
  value: "",
  disabled: true,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ເລກອ້າງອີງຂອງທຸລະກຳ",
    class: "h-[40px]",
  },
});

const refundDateField = ref<DynamicField>({
  name: "refund_date",
  type: "date",
  label: "ວັນທີ່ດັດແກ້ ສໍາເລັດ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    appendTo: "body",
    selectionMode: "single",
    placeholder: "ວັນທີ່ດັດແກ້ ສໍາເລັດ",
    class: "h-[40px]",
  },
});

const fccrefRefundField = ref<DynamicField>({
  name: "fccref_refund",
  type: "string",
  label: "ເລກອ້າງອີງ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ເລກອ້າງອີງ",
    class: "h-[40px]",
  },
});

const avisFileField = ref<DynamicField>({
  name: "avis_file",
  type: "file",
  label: "ອັບໂຫລດ ເອກະສານ",
  value: "",
  fieldWrapperAttributes: {
    class: "h-[40px]",
  },
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ອັບໂຫລດ ເອກະສານ",
    class: "h-[40px]",
  },
});

const adjustRemarkField = ref<DynamicField>({
  name: "adjust_remark",
  type: "textarea",
  label: "ໝາຍເຫດ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ໝາຍເຫດ",
    class: "h-[100px]",
  },
});

function resetForm() {
  isPendingAccountField.value.value = false;
  isPendingAccountField.value.disabled = false;
  isPendingAccountField.value.isNull = false;

  fccrefRefundField.value.value = "";
  fccrefRefundField.value.disabled = false;
  fccrefRefundField.value.isNull = false;

  refundDateField.value.value = "";
  refundDateField.value.disabled = false;
  refundDateField.value.isNull = false;

  avisFileField.value.value = "";
  avisFileField.value.disabled = false;
  avisFileField.value.defaultValue = "";
  avisFileField.value.isNull = false;
  avisFileField.value.invisible = false;

  adjustRemarkField.value.value = "";
  adjustRemarkField.value.disabled = false;
  adjustRemarkField.value.isNull = false;
}

watch([() => props.data, () => props.isOpen], ([v, io]) => {
  if (io) {
    if (v) {
      fccrefField.value.value = v.fccref;
      if (v.status === "Y" || v.status === "T") {
        refundDateField.value.value = v.refundDate ? dayjs(v.refundDate).format(dateStr.date) : "";
        refundDateField.value.disabled = true;
        fccrefRefundField.value.value = v.fccrefRefund || "";
        fccrefRefundField.value.disabled = true;
        adjustRemarkField.value.value = v.adjustRemark || "";
        adjustRemarkField.value.disabled = true;

        const avisFilePath = v?.avisFile;
        avisFileField.value.disabled = true;
        avisFileField.value.defaultValue = avisFilePath
          ? `${apiBpFileUploadUrl}${avisFilePath}`
          : "";
        if (v.status === "T") {
          isPendingAccountField.value.value = true;
          avisFileField.value.invisible = true;
        }
      }
    }
  } else {
    resetForm();
  }
});

function handleFieldsChange(e: any) {
  switch (e.name) {
    case "is_pending_account":
      {
        isPendingAccountField.value.value = e.value;
        if (isPendingAccountField.value.value) {
          refundDateField.value.isNull = true;
          fccrefRefundField.value.isNull = true;
          avisFileField.value.isNull = true;
          adjustRemarkField.value.isNull = true;
          if (props.data?.status === "T") {
            if (props.data) {
              const v = props.data;
              refundDateField.value.value = v.refundDate
                ? dayjs(v.refundDate).format(dateStr.date)
                : "";
              refundDateField.value.disabled = true;
              fccrefRefundField.value.value = v.fccrefRefund || "";
              fccrefRefundField.value.disabled = true;
              adjustRemarkField.value.value = v.adjustRemark || "";
              adjustRemarkField.value.disabled = true;
              refundDateField.value.isNull = false;
              fccrefRefundField.value.isNull = false;
              avisFileField.value.isNull = false;
              avisFileField.value.disabled = false;
              avisFileField.value.invisible = true;
              adjustRemarkField.value.isNull = false;
            }
          }
        } else {
          refundDateField.value.isNull = false;
          fccrefRefundField.value.isNull = false;
          avisFileField.value.isNull = false;
          avisFileField.value.disabled = false;
          adjustRemarkField.value.isNull = false;
          if (props.data?.status === "T") {
            const v = props.data;
            resetForm();
            refundDateField.value.value = v.refundDate
              ? dayjs(v.refundDate).format(dateStr.date)
              : "";
            fccrefRefundField.value.value = v.fccrefRefund || "";
            adjustRemarkField.value.value = v.adjustRemark || "";
          }
        }
      }
      break;
    case "refund_date":
      {
        refundDateField.value.value = e.value;
      }
      break;
    case "fccref_refund":
      {
        fccrefRefundField.value.value = e.value;
      }
      break;
    case "avis_file":
      {
        avisFileField.value.value = e.value;
      }
      break;
    case "adjust_remark":
      {
        adjustRemarkField.value.value = e.value;
      }
      break;
  }
}

function handleUpdateDialog(e: any) {
  resetForm();
  emits("on-update", e);
}

function handleSubmit(e: any) {
  emits("on-submit", e);
}

const modificationApprovalSchema = computed(() => {
  return isPendingAccountField.value.value ? isPendingAccountSchema : isNotPendingAccountSchema;
});
</script>
<template>
  <Dialog
    :style="{ width: `750px` }"
    :visible="isOpen"
    @update:visible="handleUpdateDialog"
    :modal="true"
    class="headless-ui-shadow border border-solid border-[#c3c3c3]"
    :pt="{ pcCloseButton: { class: `bg-gray-400` } }"
    :closeButtonProps="{
      class: `!bg-gray-300 !border-gray-300 !w-[2rem] !h-[2rem] !hover:bg-gray-400 !hover:border-gray-400`,
    }"
  >
    <template #closeicon>
      <Icon icon="fa-solid:times" :autofocus="false" />
    </template>
    <template #header>
      <div class="title font-bold text-lg">ບັນທຶກ ລາຍການດັດແກ້ ສໍາເລັດ</div>
      <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
        <div class="wrapper p-3 rounded-full bg-[#7A8191] flex st-shadow">
          <Icon
            icon="tabler:checkbox"
            height="none"
            :style="{ width: '24px', height: '24px', color: `white` }"
          />
        </div>
      </div>
    </template>
    <template #default>
      <DynamicForm
        :schema="modificationApprovalSchema"
        :field-list="[
          ...(props.data?.status !== 'Y' && data?.adjustOption === 'ລົງບັນຊີດັດແກ້ສົ່ງເງິນຄືນ'
            ? [isPendingAccountField]
            : []),
          fccrefField,
          refundDateField,
          fccrefRefundField,
          avisFileField,
          adjustRemarkField,
        ]"
        @input-change="handleFieldsChange"
        :dynamicFormLayoutAttrs="{
          class: `grid grid-cols-2 gap-3 md-grid-cols-2 md:gap-x-3`,
        }"
        @submit="handleSubmit"
      >
        <template
          #btn-submit
          v-if="
            props.data?.status === 'P' ||
            (props.data?.status === 'T' && !isPendingAccountField.value)
          "
        >
          <Button label="Submit" type="submit" class="mt-3 w-full">
            <template v-if="props.loading">
              <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
            </template>
            <template v-else>
              <span>ບັນທຶກ</span>
            </template>
          </Button>
        </template>
      </DynamicForm>
      <div
        v-if="props.data?.status === 'Y'"
        class="text-xl font-bold text-[var(--default-success)] text-right mt-1"
      >
        ດັດແກ້ສຳເລັດ
      </div>
    </template>
  </Dialog>
</template>
<style>
.avis_file .available-tooltip .file-title {
  max-width: 600px;
}
</style>
