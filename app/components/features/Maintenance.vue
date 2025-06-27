<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import { usePreAuthStore } from "~/store/preAuth";

const { addToast } = useToast();
const preAuthStore = usePreAuthStore();
const emits = defineEmits(["hide"]);
</script>
<template>
  <div class="forbidden w-full h-full flex items-center justify-center">
    <div class="no-permissions-allowed flex flex-col justify-center items-center h-full pb-10">
      <span class="font-bold text-[2rem] text-center">{{ preAuthStore.appStatus }}</span>
      <span class="mt-3 px-3 py-2 rounded-[50px] amazon-shadow">
        <Icon icon="ix:maintenance-info" class="user-block" />
      </span>
    </div>
  </div>
</template>
<style>
.user-block {
  color: #d11919;
  width: 2.5em;
  height: 2.5em;
}
</style>
