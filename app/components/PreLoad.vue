<script setup lang="ts">
import { usePreAuthStore } from '~/store/preAuth';
import PageLoad from './loaders/PageLoad.vue';

const preAuthStore = usePreAuthStore();
</script>
<template>
    <template v-if="preAuthStore.loading">
        <PageLoad />
    </template>
    <template v-if="!preAuthStore.loading && preAuthStore.isAuthenticated">
        <slot />
    </template>
    <template v-if="!preAuthStore.loading && preAuthStore.isForbidden">
        <slot name="forbidden" />
    </template>
</template>