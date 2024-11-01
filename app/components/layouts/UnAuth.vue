<script setup lang="ts">
import { usePreAuthStore } from "~/store/preAuth";
import Forbidden from "../features/Forbidden.vue";
const preAuthStore = usePreAuthStore();
</script>

<template>
    <div class="pinpype-base h-full flex w-full">
        <template v-if="preAuthStore.loading">
            <router-view name="pageLoad" />
        </template>
        <template v-if="!preAuthStore.loading && !preAuthStore.isAuthenticated && !preAuthStore.isForbidden">
            <router-view />
        </template>
        <template v-if="!preAuthStore.loading && preAuthStore.isForbidden">
            <Forbidden />
        </template>
    </div>
</template>