<script setup lang="ts">
import LeftSideBar from "@/components/sections/LeftSideBar.vue";
import NavBar from "@/components/sections/NavBar.vue";
import { usePreAuthStore } from "~/store/preAuth";
const preAuthStore = usePreAuthStore();
</script>

<template>
  <div class="pinpype-base h-full flex">
    <template v-if="preAuthStore.loading">
      <slot />
    </template>
    <template v-else>
      <div class="left-panel">
        <LeftSideBar />
      </div>
      <div class="right-panel grow flex flex-col overflow-auto">
        <NavBar />
        <div class="main-content p-5 overflow-auto flex flex-col h-full min-h-[500px]" id="main-content">
          <slot />
        </div>
      </div>
    </template>
  </div>
</template>
