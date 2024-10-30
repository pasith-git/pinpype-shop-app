<script setup lang="ts">
import { Icon } from "@iconify/vue";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import message from "@/constants/message.constant";
import { usePreAuthStore } from "~/store/preAuth";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";

const { addToast } = useToast();
const preAuthStore = usePreAuthStore();
const { activeUser } = storeToRefs(preAuthStore);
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
          <span class="username"><span class="">Username: </span><span class="font-bold">{{ activeUser?.username
              }}</span></span>
          <span class="email">{{ activeUser?.email }}</span>
        </div>
      </div>
      <div class="border-b-1 border-solid border-slate-200"></div>
      <div class="body">
        <ul class="menu flex flex-col items-start">
          <li class="w-full"><button
              class="w-full px-4 py-2 text-left hover:bg-[#3B82F6] hover:text-white transition-all"
              :style="{ transitionDuration: '100ms' }">My profile</button>
          </li>
          <li class="w-full"><button
              class="w-full px-4 py-2 text-left hover:bg-[#3B82F6] hover:text-white transition-all"
              :style="{ transitionDuration: '100ms' }">Setting</button>
          </li>
        </ul>
      </div>
      <div class="border-b-1 border-solid border-slate-200"></div>
      <div class="footer">
        <button class="px-4 py-3 flex items-center w-full text-[var(--default-failed)]" @click="handleLogout">
          <span>logout</span><span class="flex ml-2">
            <Icon icon="fa:sign-out"></Icon>
          </span>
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
