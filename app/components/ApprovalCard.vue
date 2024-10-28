<script setup lang="ts">
import dayjs from "@/helpers/dayjs.helper";
import { Icon } from "@iconify/vue";
import Divider from "primevue/divider";
import Popover from "primevue/popover";
import TabList from "primevue/tablist";
import TabPanel from "primevue/tabpanel";
import TabPanels from "primevue/tabpanels";
import Tabs from "primevue/tabs";
import type LoanApproval from "~/interfaces/models/loanApproval.model";
import { LoanApprovalStatus } from "~/interfaces/models/loanApproval.model";
import { commentLoanApprovalSchema } from "~/schemas/loanApproval.schema";
import type { DynamicField } from "~/types/field";
import FileIcon from "./FileIcon.vue";
import DynamicForm from "./form/DynamicForm.vue";
import Tooltip from "./tooltips/Tooltip.vue";
import TriDot from "./TriDot.vue";
import Null from "./feature/Null.vue";

type ApprovalCardProps = {
    data: LoanApproval;
};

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
            <button @click="handleOnConfirm"
                class="py-1 mt-2 px-2 w-auto rounded text-white flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
                :class="{
                    '!bg-[var(--default-success)]': inputLoanApprovalStatus == LoanApprovalStatus.APPROVED,
                    '!bg-[var(--default-failed)]': inputLoanApprovalStatus == LoanApprovalStatus.REJECTED,
                }">
                Confirm
            </button>
        </div>
    </Popover>
    <div class="approval-card flex flex-col relative rounded-md border border-solid border-[#d8d8d8] transition-all"
        :class="{ 'border-blue-600': isEyePlusHovered }" v-if="Object.values(data).length > 0">
        <div class="header p-4">
            <div class="title flex justify-between items-end leading-none whitespace-nowrap gap-x-2">
                <span class="title-name font-bold text-lg leading-none truncate">{{
                    data.loan?.document_number
                }}</span>
                <span class="tracking-date text-sm leading-none text-[var(--default-semi-text)] font-bold">{{
                    dayjs().to(dayjs.utc(data.created_at)) }}</span>
            </div>
        </div>
        <Divider class="!my-0" />
        <div class="body p-4 pb-0 relative">
            <button @mouseover="isEyePlusHovered = true" @mouseleave="isEyePlusHovered = false"
                class="flex absolute right-0 top-0 translate-x-1/2 -translate-y-1/2 p-1.5 bg-white rounded-50 border border-solid border-[#d8d8d8] hover:scale-130 transition-all z-20"
                :class="{ 'border-blue-600': isEyePlusHovered }" @click="handleOnDisplayingProgresses">
                <Icon icon="mdi:eye-plus" height="none" :style="{ width: '24px', height: `24px` }" />
            </button>
            <div class="approval-details flex flex-col gap-y-3">
                <div class="loan-amount">
                    <span class="mr-3 text-[var(--default-semi-text)] font-bold">Loan amount:</span>
                    <span class="font-bold text-lg">
                        {{ formatNumber(data.loan?.loan_amount) }} {{ data.loan?.currency?.symbol }}</span>
                </div>
                <div class="sent-by truncate flex">
                    <span class="mr-3 text-[var(--default-semi-text)] font-bold">Progress:</span>
                    <span class="truncate">
                        <Tooltip :content="data.loan_progress_type?.name">
                            <span class="truncate">
                                {{ data.loan_progress_type?.name }}
                            </span>
                        </Tooltip>
                    </span>
                </div>
                <div class="status">
                    <span class="mr-3 text-[var(--default-semi-text)] font-bold">Status:</span>
                    <span class="font-bold text-white rounded-sm py-1 px-1.5" :class="{
                        ...(data.status === LoanApprovalStatus.PENDING && {
                            'bg-[#F77400]': true,
                        }),
                        ...(data.status === LoanApprovalStatus.APPROVED && {
                            'bg-[#2CC76B]': true,
                        }),
                        ...(data.status === LoanApprovalStatus.REJECTED && {
                            'bg-[var(--default-failed)]': true,
                        }),
                    }">{{ data.status }}</span>
                </div>
                <div class="sent-by" ref="b">
                    <span class="mr-3 text-[var(--default-semi-text)] font-bold">Sent by:</span>
                    <span>{{ data.sent_by?.username }}</span>
                </div>
                <div class="features w-full mt-4">
                    <Tabs value="0">
                        <TabList :pt="{ activeBar: { class: `!w-auto` } }">
                            <Tab value="0" :pt="{ root: { class: `!p-0 !pb-2 w-auto grow` } }">Files</Tab>
                            <Tab value="1" :pt="{ root: { class: `!p-0 !pb-2 w-auto grow` } }">{{ data.status ===
                                LoanApprovalStatus.PENDING ? `Comment` : `Details` }}</Tab>
                        </TabList>
                        <TabPanels>
                            <TabPanel value="0">
                                <div class="attachment-file flex flex-col items-start h-[200px] overflow-auto">
                                    <div class="flex items-center" v-if="data.loan && data.loan.file_path">
                                        <span class="mr-3">Loan file:</span>
                                        <span>
                                            <FileIcon :file-path="data.loan.file_path" disable-download-popup-message />
                                        </span>
                                    </div>
                                    <div class="flex items-center" v-if="data.file_path">
                                        <span class="mr-3">Loan approval file:</span>
                                        <span>
                                            <FileIcon :file-path="data.file_path" disable-download-popup-message />
                                        </span>
                                    </div>
                                    <TriDot class="mt-auto mb-5" />
                                </div>

                            </TabPanel>
                            <TabPanel value="1">
                                <DynamicForm :schema="commentLoanApprovalSchema" @input-change="handleCommentChange"
                                    v-if="data.status === LoanApprovalStatus.PENDING" class="mt-0 h-[200px]"
                                    :fieldList="[documentFileField, commentField]" :dynamicFormLayoutAttrs="{
                                        class: `grid grid-cols-1 gap-1 md-grid-cols-1 md:gap-x-3`,
                                    }">
                                </DynamicForm>
                                <div v-else class="h-[200px]">
                                    <div class="flex">
                                        <span class="mr-3">Comment:</span>
                                        <span v-if="data.comment">{{ data.comment }}</span>
                                        <span v-else>
                                            <Null />
                                        </span>
                                    </div>
                                </div>
                            </TabPanel>
                        </TabPanels>
                    </Tabs>
                </div>
            </div>
        </div>
        <Divider class="!my-0" />
        <div class="footer p-2">
            <div class="is-approved flex gap-x-1 h-[35px]">
                <template v-if="data.status === LoanApprovalStatus.APPROVED">
                    <button
                        class="pointer-events-none py-1 px-1 bg-[#2CC76B] rounded text-white w-full flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity">
                        <Icon icon="mdi:check-bold" class="flex mr-1 items" />
                    </button>
                </template>
                <template v-if="data.status === LoanApprovalStatus.REJECTED">
                    <button
                        class="pointer-events-none py-1 px-1 bg-[var(--default-failed)] rounded text-white w-full flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity">
                        <Icon icon="mdi:times" class="flex mr-1 items" />
                    </button>
                </template>
                <template v-if="data.status === LoanApprovalStatus.PENDING">
                    <button @click="(e) => confirmPopperToggle(e, LoanApprovalStatus.APPROVED)"
                        class="py-1 px-1 bg-[var(--default-blue)] rounded text-white w-full flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity">
                        <Icon icon="mdi:check-bold" class="flex mr-1 items" />
                        <span>Approve</span>
                    </button>
                    <button @click="(e) => confirmPopperToggle(e, LoanApprovalStatus.REJECTED)"
                        class="p-1 px-1 rounded w-full border border-solid border-[#d8d8d8] flex justify-center items-center hover:bg-[var(--default-failed)] hover:text-white transition-all">
                        <Icon icon="mdi:times" class="flex mr-1 items" />
                        <span>Reject</span>
                    </button>
                </template>
            </div>
        </div>
    </div>
</template>
