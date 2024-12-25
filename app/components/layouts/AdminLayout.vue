<script setup lang="ts">
import { usePreAuthStore } from "~/store/preAuth";
import Forbidden from "../features/Forbidden.vue";
import LeftSideBar from "~/views/LeftSideBar.vue";
import NavBar from "~/views/NavBar.vue";
import Footer from "~/views/Footer.vue";
const preAuthStore = usePreAuthStore();
</script>

<template>
  <div class="bp-admin-layout-base h-full flex w-full">
    <template v-if="preAuthStore.loading">
      <router-view name="pageLoad" />
    </template>
    <template v-if="!preAuthStore.loading && preAuthStore.isAuthenticated">
      <div class="left-panel">
        <LeftSideBar />
      </div>
      <div class="right-panel grow flex flex-col overflow-auto relative">
        <NavBar />
        <div
          class="main-content p-5 overflow-auto flex flex-col h-full min-h-[500px]"
          id="main-content"
        >
          <router-view />
        </div>
        <Footer />
      </div>
    </template>
    <template
      v-if="!preAuthStore.loading && preAuthStore.isForbidden && !preAuthStore.isAuthenticated"
    >
      <Forbidden />
    </template>
  </div>
</template>
