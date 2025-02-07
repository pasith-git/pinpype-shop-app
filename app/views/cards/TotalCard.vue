<script setup lang="tsx">
import { Icon } from "@iconify/vue";
import type { HtmlHTMLAttributes } from "vue";
type TotalCardProps = {
  title: string;
  link: string;
  totalCount: number;
  barProps?: HtmlHTMLAttributes;
};

const props = defineProps<TotalCardProps>();
</script>
<template>
  <div class="total-card trello-shadow p-4 rounded">
    <div class="head text-xl">{{ props.title }}</div>
    <div class="body text-[2rem] mx-4 font-bold mt-1 flex justify-between items-center">
      <div>{{ props.totalCount }}</div>
      <div class="flex">
        <Icon
          icon="solar:box-bold"
          height="none"
          :style="{ width: '50px', height: '50px', color: 'gray' }"
        />
      </div>
    </div>
    <div class="footer mt-3">
      <div
        class="bg-blue-500 font-extrabold w-full h-[12.5px] mt-2 px-2 w-auto rounded text-white flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
        v-bind="props.barProps"
      >
        <!-- <Icon
          class="ml-2"
          icon="fluent:arrow-right-16-filled"
          height="none"
          :style="{ width: '20px', height: '20px', color: 'white' }"
        /> -->
      </div>
    </div>
  </div>
</template>
<style></style>
