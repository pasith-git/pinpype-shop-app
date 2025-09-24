<script setup lang="ts">
import { Icon } from "@iconify/vue";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import message from "@/constants/message.constant";
import { usePreAuthStore } from "~/store/preAuth";
import { apiPath } from "~/constants/api.constant";

const route = useRoute();
const { $config } = useNuxtApp();
const { addToast } = useToast();
const preAuthStore = usePreAuthStore();
const { activeUser } = storeToRefs(preAuthStore);
const emits = defineEmits(["hide"]);

async function handleLogout() {
  const resLogout: Response<any> = await $fetch($config.app.baseApiUri + apiPath.auth.logout, {
    ignoreResponseError: true,
    method: "post",
    credentials: "include",
    ...(localStorage.getItem("auth_token") && {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
      },
    }),
  });

  if (!resLogout.errors) {
    const keysToKeep = [
      /* "left_side_menu_list",  */ "is_left_side_bar_expanded" /* , "active_tabs" */,
    ];

    const preserved: Record<string, string> = {};

    keysToKeep.forEach((key) => {
      const value = localStorage.getItem(key);
      if (value !== null) {
        preserved[key] = value;
      }
    });

    localStorage.clear();

    Object.entries(preserved).forEach(([key, value]) => {
      localStorage.setItem(key, value);
    });

    addToast(message.loggedOut + "...", "error");
    emits("hide");
    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  } else {
    addToast(JSON.stringify(resLogout.errors), "error");
  }
}

const router = useRouter();
</script>

<template>
  <div class="user-dropdown">
    <div class="user-dropdown-wrapper">
      <div class="header">
        <div class="user-header flex flex-col px-4 py-3">
          <span class="username"
            ><span class="">Username: </span
            ><span class="font-bold">{{ activeUser?.username }}</span></span
          >
          <span class="email">{{ activeUser?.email }}</span>
        </div>
      </div>
      <div class="border-b-1 border-solid border-slate-200"></div>
      <div class="body">
        <ul class="menu flex flex-col items-start">
          <li class="w-full">
            <button
              @click="() => router.push(`/my-profile/${route.params.pid || ''}`)"
              class="w-full px-4 py-2 text-left hover:bg-[#3B82F6] hover:text-white transition-all flex items-center"
              :style="{ transitionDuration: '100ms' }"
            >
              <span class="mr-1.5 flex">
                <Icon icon="gg:profile" height="none" :style="{ width: '25px', height: '25px' }" />
              </span>
              <span>My profile</span>
            </button>
          </li>
        </ul>
      </div>
      <div class="border-b-1 border-solid border-slate-200"></div>
      <div class="footer">
        <button
          class="px-4 py-3 flex items-center w-full text-[var(--default-failed)]"
          @click="handleLogout"
        >
          <span>logout</span
          ><span class="flex ml-2">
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
