<script setup lang="ts">
import LeftSideBar from "@/components/sections/LeftSideBar.vue";
import NavBar from "@/components/sections/NavBar.vue";
import { usePreAuthStore } from "~/store/preAuth";
const preAuthStore = usePreAuthStore();

</script>

<template>
  <div class="pinpype-base h-full flex" v-if="preAuthStore.isAuthenticated">
    <div class="left-panel">
      <LeftSideBar />
    </div>
    <div class="right-panel grow flex flex-col overflow-auto">
      <NavBar />
      <div class="main-content p-5 overflow-auto flex flex-col h-full min-h-[500px]" id="main-content">
        <slot />
      </div>
    </div>

  </div>

</template>
