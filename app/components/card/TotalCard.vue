<script setup lang="ts">
import { Icon } from "@iconify/vue";

type TotalCardProps = {
  title: string;
  count?: number;
  icon: string;
  color: string;
};

defineProps<TotalCardProps>();
</script>
<template>
  <div class="total-card p-4 amazon-shadow rounded-md">
    <div class="header">
      <div class="wrapper flex items-center">
        <div
          class="icon mr-2 rounded-md flex p-1 text-white"
          :style="{ backgroundColor: `${color}` }"
        >
          <Icon :icon="icon" height="none" :style="{ width: '25px', height: '25px' }" />
        </div>
        <div class="title font-bold truncate">{{ $t(title) }}</div>
      </div>
    </div>
    <div class="body py-2">
      <div class="total-number text-[2rem] font-extrabold text-center">
        {{ (count || 0).toLocaleString() }}
      </div>
    </div>
  </div>
</template>
