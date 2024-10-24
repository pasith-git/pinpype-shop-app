<script setup lang="ts">
import PageLoad from './components/loaders/PageLoad.vue';
import { usePreAuthStore } from './store/preAuth';
import "@/assets/scrollbar.css";

const preAuthStore = usePreAuthStore();

</script>
<template>
  <PageLoad v-if="preAuthStore.loading" />
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>