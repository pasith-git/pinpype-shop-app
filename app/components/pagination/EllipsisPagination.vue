<script setup lang="tsx">
import { Icon } from "@iconify/vue";
import { computed, h, onUpdated, toRefs, watch } from "vue";

type EllipsisPaginationProps = {
    totalPages: number;
    currentPage: number;
    pageNumberToShow?: number;
}

const props = defineProps<EllipsisPaginationProps>()

const emits = defineEmits(["onPageChange"])

function onPageChange(pageNumber: number) {
    emits("onPageChange", pageNumber);
}

const { totalPages, currentPage, pageNumberToShow } = toRefs(props);


const renderPageNumbers = computed(() => {
    const pageNumberToShowValue = pageNumberToShow.value || 3
    const pageNumbers = [];
    const halfpageNumberToShow = Math.floor(pageNumberToShowValue / 2);
    let startPage = Math.max(1, currentPage.value - halfpageNumberToShow);
    const endPage = Math.min(totalPages.value, startPage + pageNumberToShowValue - 1);

    if (endPage - startPage < pageNumberToShowValue - 1) {
        startPage = Math.max(1, endPage - pageNumberToShowValue + 1);
    }

    if (startPage > 1) {
        pageNumbers.push(
            { pageNumber: 1 }
        );
        if (startPage > 2) {
            pageNumbers.push(
                { disabled: true }
            );
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        pageNumbers.push(
            { pageNumber: i }
        );
    }

    if (endPage < totalPages.value) {
        if (endPage < totalPages.value - 1) {
            pageNumbers.push(
                { disabled: true }
            );
        }
        pageNumbers.push(
            { pageNumber: totalPages.value }
        );
    }

    return pageNumbers

})

</script>
<template>
    <div class="flex justify-center">
        <button class="m-1 rounded bg-blue-500 px-3 py-2 text-white"
            :class="{ 'cursor-not-allowed opacity-70': currentPage === 1 }"
            v-on="currentPage !== 1 ? { click: () => onPageChange(1) } : {}" :disabled="currentPage === 1">
            <Icon icon="fa-solid:angle-double-left" />
        </button>
        <button class="m-1 rounded bg-blue-500 px-3 py-2 text-white"
            :class="{ 'cursor-not-allowed opacity-70': currentPage === 1 }"
            v-on="currentPage !== 1 ? { click: () => onPageChange(currentPage - 1) } : {}"
            :disabled="currentPage === 1">
            <Icon icon="fa-solid:angle-left" />
        </button>
        <template v-for="(renderPageNumber, index) in renderPageNumbers" :key="index">
            <button v-if="!renderPageNumber.disabled && renderPageNumber.pageNumber"
                @click="onPageChange(renderPageNumber.pageNumber)"
                class="m-1 rounded px-3 py-2 text-blue-500 pagination"
                :class="{ 'bg-blue-500 text-white': renderPageNumber.pageNumber === currentPage }">
                {{ renderPageNumber.pageNumber }}
            </button>
            <button v-if="renderPageNumber.disabled"
                class="m-1 rounded px-3 py-2 flex items-end cursor-default pagination" disabled>
                <Icon icon="fa-solid:ellipsis-h" />
            </button>
        </template>
        <button class="m-1 rounded bg-blue-500 px-3 py-2 text-white pagination"
            :class="{ 'cursor-not-allowed opacity-70': currentPage === totalPages }"
            v-on="currentPage !== totalPages ? { click: () => onPageChange(currentPage + 1) } : {}"
            :disabled="currentPage === totalPages">
            <Icon icon="fa-solid:angle-right" />
        </button>
        <button class="m-1 rounded bg-blue-500 px-3 py-2 text-white pagination"
            :class="{ 'cursor-not-allowed opacity-70': currentPage === totalPages }"
            v-on="currentPage !== totalPages ? { click: () => onPageChange(totalPages) } : {}"
            :disabled="currentPage === totalPages">
            <Icon icon="fa-solid:angle-double-right" />
        </button>
    </div>
</template>

<style scoped>
button.pagination {
    line-height: 1;
}
</style>