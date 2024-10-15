<script setup lang="ts">
import { useAuthStore } from "@/store/auth";
import PageLoad from "./loaders/PageLoad.vue";

const authStore = useAuthStore();

</script>

<template>
  <PageLoad v-if="authStore.loading" />
  <template v-if="!authStore.loading && !authStore.isAuthenticated">
    <router-view></router-view>
  </template>
</template>
