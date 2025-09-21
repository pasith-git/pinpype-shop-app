<script lang="tsx" setup>
import { usePreAuthStore } from "~/store/preAuth";
import { Icon } from "@iconify/vue";
import { useFeatureStore } from "~/store/feature";

const preAuthStore = usePreAuthStore();
const featureStore = useFeatureStore();
const activeWallet = defineModel<{ [key: string]: any }>("activeWallet", {
  default: () => {},
});
</script>
<template>
  <div
    class="wallets w-full main overflow-auto grid gap-3 md:gap-3 p-[2px] grid-cols-2 sm-grid-cols-2 md-grid-cols-3 lg-grid-cols-3 xl-grid-cols-3 2xl-grid-cols-3"
  >
    <div v-for="(w, i) in preAuthStore.myWallets" :key="i">
      <button
        type="button"
        class="menu-card p-4 amazon-shadow rounded-md relative w-full"
        :class="{
          'text-green-700 border-green-700 font-bold': activeWallet && activeWallet.id === w.id,
        }"
        @click="activeWallet && activeWallet.id === w.id ? (activeWallet = {}) : (activeWallet = w)"
      >
        <div
          class="absolute right-0 top-0 mt-1.5 mr-2 font-bold text-sm rounded-[25px] material-shadow"
        >
          <div
            class="bg-gray-500 p-[4px] flex justify-center items-center rounded-[25px] min-w-[25px] h-[25px] border border-solid border-white color-white"
            :class="{
              'bg-green-700': activeWallet && activeWallet.id === w.id,
            }"
          >
            {{ i + 1 }}
          </div>
        </div>
        <div class="header">
          <div class="flex gap-1-2 justify-center">
            <Icon
              :icon="`tabler:wallet`"
              height="none"
              :style="{ width: '25px', height: '25px' }"
            />
            <div class="font-bold">{{ w.currency.name }}</div>
          </div>
          <div class="wrapper flex items-center mt-1">
            <div
              class="icon mr-2 rounded-md flex p-1 text-white bg-[var(--default-bp-main-color)]"
            ></div>
            <div class="title font-bold truncate">{{ w.wallet_name }}</div>
          </div>
          <div class="balance mt-1">
            Available:
            <span class="font-bold"
              >{{ w.balance.toLocaleString() }} {{ featureStore.currencySymbol }}</span
            >
          </div>
        </div>
      </button>
    </div>
  </div>
</template>
<style></style>
