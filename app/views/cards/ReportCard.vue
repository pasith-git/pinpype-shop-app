<script setup lang="ts">
import { Icon } from "@iconify/vue";
import _ from "lodash";
import type { Report } from "~/interfaces/models/report.model";
import type Shop from "~/interfaces/models/shop.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";

type ReportProps = Partial<Report> & {
  no: number;
};

const props = defineProps<ReportProps>();
</script>
<template>
  <div class="report-card p-4 amazon-shadow rounded-md relative">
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
        <div class="icon mr-2 rounded-md flex p-1 text-white bg-[var(--default-bp-main-color)]">
          <Icon
            :icon="`mingcute:box-3-line`"
            height="none"
            :style="{ width: '25px', height: '25px' }"
          />
        </div>
        <div class="title font-bold truncate">{{ _.capitalize(props.name) }}</div>
      </div>
    </div>
  </div>
</template>
