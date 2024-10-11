<script setup lang="ts">
import LeftSideBar from "~/app/components/sections/LeftSideBar.vue";
import NavBar from "~/app/components/sections/NavBar.vue";
import { useAuthStore } from "~/app/store/auth";
</script>

<template>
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
