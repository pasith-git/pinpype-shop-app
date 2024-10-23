<script setup lang="tsx">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import type LoanApproval from "@/interfaces/models/loanApproval.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import type DataTableFilter from "@/types/dataTableFilter";
import Breadcrumb from '~/components/Breadcrumb.vue';
import { dateStr } from "~/constants/feature.constant";
import dayjs from "@/helpers/dayjs.helper";
import ApprovalCard from "~/components/ApprovalCard.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";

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
    $ppFetch<Response<LoanApproval[]>>(apiPath.loanApproval.getAllMyTasks, {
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
    console.log(result);
    return result;
});

const breadcrumbList = ref(generateBreadcrumb([
    { name: "home", url: "/management/home", onlyIcon: "ic:baseline-home" },
    { name: "approval lists", url: "/my-tasks/approval-lists" }]
))

</script>
<template>
    <div class="management-breadcrumb mb-4">
        <Breadcrumb :breadcrumbList />
    </div>
    <div v-if="rowStatus === 'loading'">
        <Spinner01 />
    </div>
    <div class="my-tasks-approval-lists overflow-auto grid" v-if="rowStatus === 'found'">
        <div class="wrapper">
            <div
                class="grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-3 2xl-grid-cols-4 2xl-grid-cols-5 md:gap-x-3">
                <div v-for="(loanApproval, index) in data" :key="index"
                    class="rounded-md border border-solid border-[#d8d8d8]">
                    <ApprovalCard :data="loanApproval" />
                </div>
            </div>

        </div>
    </div>
</template>