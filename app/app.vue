<script setup lang="ts">
import PageLoad from './components/loaders/PageLoad.vue';
import { usePreAuthStore } from './store/preAuth';
import "@/assets/scrollbar.css";


</script>
<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>