<script setup lang="ts">
import Divider from 'primevue/divider';
import type LoanApproval from '~/interfaces/models/loanApproval.model';
import dayjs from "@/helpers/dayjs.helper";
import Tabs from 'primevue/tabs';
import TabList from 'primevue/tablist';
import TabPanel from 'primevue/tabpanel';
import TabPanels from 'primevue/tabpanels';
import FileIcon from './FileIcon.vue';
import DynamicForm from './form/DynamicForm.vue';
import { commentLoanApprovalSchema } from '~/schemas/loanApproval.schema';
import type { DynamicField } from '~/types/field';
import { LoanApprovalStatus } from '~/interfaces/models/loanApproval.model';
import { useElementSize } from '@vueuse/core';
import Tooltip from './tooltips/Tooltip.vue';
import { Icon } from "@iconify/vue";

type ApprovalCardProps = {
    data: LoanApproval
}

const props = defineProps<ApprovalCardProps>()
const data = toRef(props, "data");

const documentFileField = ref<DynamicField>({
    name: "document_file",
    type: "file",
    label: "Attachment file",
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

</script>
<template>
    <div class="approval-card flex flex-col" v-if="Object.values(data).length > 0">
        <div class="header p-4">
            <div class="title flex justify-between items-end leading-none whitespace-nowrap gap-x-2">
                <span class="title-name font-bold text-lg leading-none truncate">{{ data.loan?.document_number }}</span>
                <span class="tracking-date text-sm leading-none text-[var(--default-semi-text)] font-bold">{{
                    dayjs().to(dayjs.utc(data.created_at)) }}</span>
            </div>
        </div>
        <Divider class="!my-0" />
        <div class="body p-4 pb-0">
            <div class="approval-details flex flex-col gap-y-3">
                <div class="loan-amount">
                    <span class="mr-3 text-[var(--default-semi-text)] font-bold">Loan amount:</span>
                    <span class="font-bold text-lg"> {{ formatNumber(data.loan?.loan_amount) }} {{
                        data.loan?.currency?.symbol
                    }}</span>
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
                            'bg-[#F77400]': true,
                        })
                    }">{{ data.status }}</span>
                </div>
                <div class="sent-by" ref="b">
                    <span class="mr-3 text-[var(--default-semi-text)] font-bold">Sent by:</span>
                    <span>{{ data.sent_by?.username }}</span>
                </div>
                <div class="features w-full mt-4">
                    <Tabs value="0">
                        <TabList :pt="{ activeBar: { class: `!w-auto` } }">
                            <Tab value="0" :pt="{ root: { class: `!p-0 !pb-2 w-auto grow` } }">Attachment</Tab>
                            <Tab value="1" :pt="{ root: { class: `!p-0 !pb-2 w-auto grow` } }">Comment</Tab>
                        </TabList>
                        <TabPanels>
                            <TabPanel value="0">
                                <div class="attachment-file flex flex-col items-start h-[200px]"
                                    v-if="data.loan && data.loan.file_path">
                                    <div class="flex items-center">
                                        <span class="mr-3">Loan attachment file:</span>
                                        <span>
                                            <FileIcon :file-path="data.loan.file_path" disable-download-popup-message />
                                        </span>
                                    </div>
                                    <div class="flex justify-center w-full mt-auto mb-5">
                                        <Icon icon="bi:three-dots" height="none"
                                            :style="{ width: '24px', height: '24px' }" />
                                    </div>
                                </div>
                            </TabPanel>
                            <TabPanel value="1">
                                <DynamicForm :schema="commentLoanApprovalSchema" @input-change="handleCommentChange"
                                    class="mt-0 h-[200px]" :fieldList="[documentFileField, commentField]"
                                    :dynamicFormLayoutAttrs="{ class: `grid grid-cols-1 gap-1 md-grid-cols-1 md:gap-x-3` }">
                                </DynamicForm>
                            </TabPanel>
                        </TabPanels>
                    </Tabs>
                </div>
            </div>
        </div>
        <Divider class="!my-0" />
        <div class="footer p-2">
            <div class="is-approved flex gap-x-1">
                <button
                    class="py-1 px-1 bg-[var(--default-blue)] rounded text-white w-full flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity">
                    <Icon icon="mdi:check-bold" class="flex mr-1 items" />
                    <span>Approved</span>
                </button>
                <button
                    class="p-1 px-1  rounded w-full border border-solid border-[#d8d8d8] flex justify-center items-center hover:bg-[var(--default-failed)] hover:text-white transition-all">
                    <Icon icon="mdi:times" class="flex mr-1 items" />
                    <span>Decline</span>
                </button>
            </div>
        </div>
    </div>
</template>