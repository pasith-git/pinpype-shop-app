<script setup lang="ts">
import { useAuthStore } from '@/store/auth';
import PageLoad from './loaders/PageLoad.vue';

const authStore = useAuthStore();

onMounted(() => {
    authStore.fetchAuth();
})

</script>

<template>
    <PageLoad v-if="authStore.loading" />
    <template v-if="!authStore.loading && authStore.isAuthenticated">
        <router-view name="protected"></router-view>
    </template>
</template>