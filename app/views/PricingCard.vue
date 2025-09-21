<script setup lang="ts">
import { Icon } from "@iconify/vue";
import _ from "lodash";
import Divider from "primevue/divider";
import type Pricing from "~/interfaces/models/pricing.model";
import { useAuthStore } from "~/store/auth";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";

type PricingCardProps = {
  data: Pricing;
};

const router = useRouter();
const route = useRoute();

const featureStore = useFeatureStore();
const preAuthStore = usePreAuthStore();
const preAuth = storeToRefs(preAuthStore);

const props = defineProps<PricingCardProps>();

const activePackage = computed(() => {
  return preAuth.activeUser?.value?.shop_package_payment;
});

const isPaidPackage = computed(() => {
  return activePackage.value?.shop_package_id === props.data.id;
});

const emits = defineEmits(["onClickPricingCard", "onClickRenewPricingCard"]);
</script>
<template>
  <div class="menu-card p-4 amazon-shadow rounded-md relative">
    <div class="header">
      <div class="wrapper flex items-center">
        <div class="icon mr-2 rounded-md flex p-1 text-white bg-[var(--default-bp-main-color)]">
          <Icon :icon="`ri:box-3-fill`" height="none" :style="{ width: '25px', height: '25px' }" />
        </div>
        <div class="title font-bold truncate text-2xl">{{ _.capitalize(data.name) }}</div>
      </div>
    </div>
    <Divider />
    <div class="body mt-5">
      <div class="price font-bold text-2xl mb-2.5 text-center">
        <div class="flex flex-col">
          <span>
            {{ data.price != 0 ? `${featureStore.currencySymbol} ${data.readable_price}` : "Free" }}
          </span>
          <span v-if="data.duration_type === 'yearly'" class="text-sm text-gray-500">
            Normal price {{ featureStore.currencySymbol }}
            <span class="line-through">
              {{ `${formatNumber(data.price + data.price * 0.15)}` }}</span
            >
          </span>
        </div>
        <span class="text-sm font-bold">{{ _.capitalize(data.duration_type) }}</span>
      </div>
      <div class="desc mb-2.5 texe-xl text-gray-500">
        {{ _.capitalize(data.description) }}
      </div>
      <ul class="desc mb-5 texe-xl font-extrabold flex flex-col gap-y-2 items-center">
        <li>
          🛒 Shops: <strong>{{ data.shop_limit }}</strong>
        </li>
        <li>
          👤 Users: <strong>{{ data.user_limit }}</strong>
        </li>
      </ul>
      <template v-if="preAuthStore.featureStatus === 'PACKAGE_EXPIRED'">
        <button
          :disabled="!isPaidPackage"
          class="p-2 text-center !w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid transition-all"
          :class="{
            'text-white bg-green-700 font-bold': isPaidPackage,
            ' hover:text-blue-700 hover:border-blue-500': !isPaidPackage,
          }"
          @click="emits('onClickRenewPricingCard', data)"
        >
          {{ "Renew" }}
        </button>
      </template>
      <template v-else>
        <button
          :disabled="!!activePackage?.id"
          class="p-2 text-center !w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid transition-all"
          :class="{
            'text-white bg-[var(--default-bp-main-color)] font-bold': isPaidPackage,
            ' hover:text-green-700 hover:border-green-500': !isPaidPackage,
          }"
          @click="emits('onClickPricingCard', data)"
        >
          {{ isPaidPackage ? "Your paid" : "Choose" }}
        </button>
      </template>
    </div>
  </div>
</template>
