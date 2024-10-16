<script setup lang="ts">
import LeftSideBar from "@/components/sections/LeftSideBar.vue";
import NavBar from "@/components/sections/NavBar.vue";
import { useAuthStore } from "~/store/auth";
const authStore = useAuthStore();


</script>

<template>
  <div class="pinpype-base h-full flex" v-if="authStore.isAuthenticated">
    <div class="left-panel">
      <LeftSideBar />
    </div>
    <div class="right-panel grow flex flex-col overflow-hidden">
      <NavBar />
      <div class="main-content p-5 overflow-auto grow">
        <slot />
      </div>
    </div>
  </div>

</template>
