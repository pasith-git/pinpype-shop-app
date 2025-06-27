<script setup lang="ts">
import "@/assets/scrollbar.css";

import { useI18n } from "vue-i18n";
import { usePreAuthStore } from "./store/preAuth";

const { setLocale } = useI18n();
const preAuthStore = usePreAuthStore();
onMounted(() => {
  const lang = localStorage.getItem("lang");
  if (lang) {
    setLocale(lang);
  }
});
watch(preAuthStore, (v) => {
  if (v.isAuthenticated !== undefined) {
    preAuthStore.loading = false;
  }
});
</script>
<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
