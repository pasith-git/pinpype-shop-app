<script setup lang="ts">
import LeftSideBar from "~/components/sections/LeftSideBar.vue";
import NavBar from "~/components/sections/NavBar.vue";
import { useAuthStore } from "~/store/auth";
const auth = useAuthStore();
</script>

<template>
  <div v-if="auth.loading">loading...</div>
  <div class="pinpype-base h-full flex">
    <div class="left-panel">
      <LeftSideBar />
    </div>
    <div class="right-panel grow flex flex-col overflow-hidden">
      <NavBar />
      <div class="main-content p-2 overflow-auto grow">
        <router-view></router-view>
      </div>
    </div>
  </div>
</template>
