<script setup lang="ts">
import { usePreAuthStore } from "~/store/preAuth";
import Forbidden from "../features/Forbidden.vue";
import ResetPassword from "../features/ResetPassword.vue";
const preAuthStore = usePreAuthStore();
</script>

<template>
  <div class="bp-admin-layout-base h-full flex w-full">
    <template v-if="preAuthStore.loading">
      <router-view name="pageLoad" />
    </template>
    <template
      v-if="!preAuthStore.loading && !preAuthStore.isAuthenticated && !preAuthStore.isForbidden"
    >
      <router-view />
    </template>
    <template v-if="!preAuthStore.loading && preAuthStore.isForbidden">
      <ResetPassword v-if="preAuthStore.status === 'resetPassword'" />
      <Forbidden v-if="preAuthStore.status === 'unactivated'" />
    </template>
  </div>
</template>
