<script setup lang="tsx">
import { Icon } from "@iconify/vue";
import type { HtmlHTMLAttributes } from "vue";
import type { Report } from "~/interfaces/models/report.model";

type ReportProps = Partial<Report> & {
  no?: number;
  barProps?: any;
};

const props = defineProps<ReportProps>();
</script>
<template>
  <div class="total-card trello-shadow p-4 rounded">
    <div class="head text-xl">{{ props.name }}</div>
    <div class="body text-[2rem] font-bold mt-1 flex justify-between items-center">
      <div
        class="truncate"
        v-ptooltip="{
          content: props.value?.toLocaleString(),
          popperTriggers: ['hover'],
          placement: 'top',
        }"
      >
        {{ props.value?.toLocaleString() }}
      </div>
      <div v-if="props.suffix">{{ props.suffix }}</div>
      <div class="flex ml-1">
        <Icon
          icon="solar:box-bold"
          height="none"
          :style="{ width: '50px', height: '50px', color: 'gray' }"
        />
      </div>
    </div>
    <div class="footer mt-3">
      <div
        class="bg-blue-500 font-extrabold **:h-[12.5px] mt-2 w-auto rounded text-white flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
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
