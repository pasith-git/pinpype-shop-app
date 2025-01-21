<script setup lang="ts">
import "@/assets/scrollbar.css";
import { Transition } from "vue";
import { useI18n } from "vue-i18n";

const { setLocale } = useI18n();

onMounted(() => {
  const lang = localStorage.getItem("lang");
  if (lang) {
    setLocale(lang);
  }
});
</script>
<template>
  <NuxtRouteAnnouncer />
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>
