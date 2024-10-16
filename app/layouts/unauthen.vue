<script setup lang="ts">
import { usePreAuthStore } from "~/store/preAuth";
const preAuthStore = usePreAuthStore();
</script>

<template>
    <template v-if="!preAuthStore.loading">
        <slot />
    </template>
</template>
