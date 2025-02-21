<script setup lang="ts">
import { Transition } from "vue";
import { useRoute } from "vue-router";
import { usePreAuthStore } from "~/store/preAuth";
import Footer from "~/views/Footer.vue";
import LeftSideBar from "~/views/LeftSideBar.vue";
import NavBar from "~/views/NavBar.vue";
import Forbidden from "../features/Forbidden.vue";
import ResetPassword from "../features/ResetPassword.vue";

const route = useRoute();

const preAuthStore = usePreAuthStore();
</script>

<template>
  <div class="bp-admin-layout-base h-full flex w-full">
    <template v-if="preAuthStore.loading">
      <router-view name="pageLoad" />
    </template>
    <div v-if="!preAuthStore.loading && preAuthStore.isAuthenticated" class="w-full flex">
      <div class="left-panel">
        <LeftSideBar />
      </div>
      <div class="right-panel grow flex flex-col overflow-auto relative">
        <NavBar />
        <Transition name="fade" mode="out-in" appear>
          <div
            :key="route.path"
            class="main-content p-5 overflow-auto flex flex-col h-full min-h-[500px]"
            id="main-content"
          >
            <router-view />
          </div>
        </Transition>
        <Footer />
      </div>
    </div>
    <template
      v-if="!preAuthStore.loading && preAuthStore.isForbidden && !preAuthStore.isAuthenticated"
    >
      <ResetPassword v-if="preAuthStore.status === 'resetPassword'" />
      <Forbidden v-if="preAuthStore.status === 'unactivated'" />
    </template>
  </div>
</template>
<style>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.1s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-enter-from {
  transform: scale(0.9);
}

.fade-leave-to {
  transform: none;
}
</style>
