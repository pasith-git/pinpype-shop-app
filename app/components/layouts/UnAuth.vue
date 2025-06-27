<script setup lang="ts">
import { usePreAuthStore } from "~/store/preAuth";
import Forbidden from "../features/Forbidden.vue";
import ResetPassword from "../features/ResetPassword.vue";
import Maintenance from "../features/Maintenance.vue";
const preAuthStore = usePreAuthStore();
</script>

<template>
  <div class="bp-admin-layout-base h-full flex w-full">
    <template v-if="preAuthStore.loading">
      <router-view name="pageLoad" />
    </template>
    <router-view
      v-if="!preAuthStore.loading && !preAuthStore.isAuthenticated && !preAuthStore.isForbidden"
    />
    <template v-if="!preAuthStore.loading && preAuthStore.isForbidden">
      <Maintenance v-if="preAuthStore.status === 'maintenance'" />
      <ResetPassword v-if="preAuthStore.status === 'resetPassword'" />
      <Forbidden v-if="preAuthStore.status === 'unactivated'" />
    </template>
  </div>
</template>
