<script setup lang="ts">
import PageLoad from './components/loaders/PageLoad.vue';
import { useAuthStore } from './store/auth';
import { usePreAuthStore } from './store/preAuth';

const preAuthStore = usePreAuthStore();

</script>
<template>
  <PageLoad v-if="preAuthStore.loading" />
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
