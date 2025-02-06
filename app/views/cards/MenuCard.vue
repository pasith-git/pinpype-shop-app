<script setup lang="ts">
import { Icon } from "@iconify/vue";
import _ from "lodash";
import type Menu from "~/interfaces/models/menu.model";

type MenuCardProps = Partial<Menu>;

const router = useRouter();
const route = useRoute();

const props = defineProps<MenuCardProps>();
</script>
<template>
  <div class="menu-card p-4 amazon-shadow rounded-md">
    <div class="header">
      <div class="wrapper flex items-center">
        <div class="icon mr-2 rounded-md flex p-1 text-white bg-[var(--default-bp-main-color)]">
          <Icon
            :icon="props.icon || `fluent-mdl2:navigate-back-mirrored`"
            height="none"
            :style="{ width: '25px', height: '25px' }"
          />
        </div>
        <div class="title font-bold truncate">{{ _.capitalize(title) }}</div>
      </div>
    </div>
    <div class="body mt-5">
      <button
        @click="router.push(url as string)"
        class="p-2 text-center w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid hover:text-green-700 hover:border-green-500 transition-all"
        :class="{ 'text-green-700 border-green-700 font-bold': route.path === url }"
      >
        {{ route.path === url ? "ຫນ້າປັດຈຸບັນ" : "ໄປຫນ້ານີ້" }}
      </button>
    </div>
  </div>
</template>
