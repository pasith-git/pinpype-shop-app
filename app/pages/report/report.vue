<script setup lang="ts">
import Breadcrumb from '~/components/Breadcrumb.vue';
import PreLoad from '~/components/PreLoad.vue';
import ReportUserLoan from '~/pages/report/ReportUserLoan.vue';
import ReportLoan from './ReportLoan.vue';

const breadcrumbList = ref(generateBreadcrumb([
    { name: "home", url: "/management/home", onlyIcon: "ic:baseline-home" },
    { name: "reports", url: "/reports" }]
))

</script>
<template>
    <PreLoad>
        <div class="management-breadcrumb mb-4">
            <Breadcrumb :breadcrumbList />
        </div>
        <div
            class="table-management-wrapper rounded-md amazon-shadow p-4 border border-solid border-[#d8d8d8] overflow-auto grid">
            <div class="report-user-loan">
                <ReportUserLoan />
            </div>
            <div class="report-loan mt-5">
                <ReportLoan />
            </div>
        </div>

    </PreLoad>
</template>