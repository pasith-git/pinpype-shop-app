<script setup lang="ts">
import PageLoad from './components/loaders/PageLoad.vue';
import { useAuthStore } from './store/auth';

const authStore = useAuthStore();
</script>
<template>
  <PageLoad v-if="authStore.loading" />
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
