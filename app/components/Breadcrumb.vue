<script setup lang="tsx">
import { Icon } from "@iconify/vue";
import type { BreadcrumbList } from "~/utils/feature";

defineProps<{ breadcrumbList: BreadcrumbList[] }>()

</script>
<template>
    <div class="breadcrumb">
        <div class="breadcrumb-menu flex text-[#7b7b7b] items-center">
            <div class="breadcrumb-list flex" v-for="(breadcrumb, index) in breadcrumbList" :key="index">
                <NuxtLink :to="breadcrumb.url" v-if="breadcrumb.url">
                    <span v-if="!breadcrumb.onlyIcon">{{ breadcrumb.name }}</span>
                    <span v-else class="flex">
                        <Icon :icon="breadcrumb.onlyIcon" height="none" :style="{ width: '24px', height: '24px' }" />
                    </span>
                </NuxtLink>
                <div class="breadcrumb-seperator flex items-center mx-2" v-if="breadcrumb.seperator">
                    <Icon icon="fa-solid:angle-right" />
                </div>
            </div>
        </div>
    </div>
</template>