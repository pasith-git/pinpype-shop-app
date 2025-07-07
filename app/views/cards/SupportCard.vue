<script setup lang="ts">
import { Icon } from "@iconify/vue";
import _ from "lodash";
import type Menu from "~/interfaces/models/menu.model";

type SupportCardProps = {
  no: number;
  title: string;
  icon?: string;
};

const router = useRouter();
const route = useRoute();

const props = defineProps<SupportCardProps>();
</script>
<template>
  <div class="menu-card p-4 amazon-shadow rounded-md relative">
    <div
      class="absolute right-0 top-0 mt-1.5 mr-2 font-bold text-sm rounded-[25px] material-shadow"
    >
      <div
        class="bg-gray-500 p-[4px] flex justify-center items-center rounded-[25px] min-w-[25px] h-[25px] border border-solid border-white color-white"
      >
        {{ props.no }}
      </div>
    </div>
    <div class="header">
      <div class="wrapper flex items-center">
        <div class="icon mr-2 rounded-md flex p-1 text-white bg-blue-600">
          <Icon
            :icon="props.icon || `fluent:person-support-16-filled`"
            height="none"
            :style="{ width: '25px', height: '25px' }"
          />
        </div>
        <div class="title font-bold truncate">{{ _.capitalize(title) }}</div>
      </div>
    </div>
    <div class="body mt-5">
      <button
        class="p-2 text-center w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid hover:text-blue-700 hover:border-blue-500 transition-all"
      >
        Execute
      </button>
    </div>
  </div>
</template>
