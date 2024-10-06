<script setup lang="ts">
import { useAuthStore } from "~/store/auth";
import { Icon } from "@iconify/vue";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";
import type Response from "~/interfaces/models/response.model";
import { useToast } from "~/lib/toast/useToast";
import message from "~/constants/message.constant";

const { addToast } = useToast();
const authStore = useAuthStore();
const activeUser = authStore.activeUser;
const emits = defineEmits(["hide"]);

async function handleLogout() {
  const resLogout = await $fetch<Response<any>>(apiBaseUrl + apiPath.auth.logout, {
    ignoreResponseError: true,
    method: "post",
    credentials: "include",
  });

  if (!resLogout.errors) {
    addToast(message.loggedOut + "...", "error");
    emits("hide");
    setTimeout(() => {
      window.location.href = "/sign-in";
    }, 1000);
  } else {
    addToast(JSON.stringify(resLogout.errors), "error");
  }
}
</script>

<template>
  <div class="user-dropdown">
    <div class="user-dropdown-wrapper">
      <div class="header">
        <div class="user-header flex flex-col px-4 py-3">
          <span class="username"
            ><span class="font-extralight">username: </span
            ><span class="font-bold">{{ activeUser?.username }}</span></span
          >
          <span class="email font-extralight text-sm">{{ activeUser?.email }}</span>
        </div>
      </div>
      <div class="border-b-1 border-solid border-slate-200"></div>
      <div class="body">
        <ul class="menu">
          <li><button></button></li>
          <li><button></button></li>
        </ul>
      </div>
      <div class="border-b-1 border-solid border-slate-200"></div>
      <div class="footer">
        <button
          class="px-4 py-3 flex items-center w-full text-[var(--default-failed)]"
          @click="handleLogout"
        >
          <span>logout</span><span class="flex ml-2"><Icon icon="fa:sign-out"></Icon></span>
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.tooltip-arrow {
  display: none !important;
}
</style>
