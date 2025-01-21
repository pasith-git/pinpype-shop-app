<script setup lang="ts">
import { Icon } from "@iconify/vue";
export interface GoToCard {
  title: string;
  url: string;
  icon?: string;
  bgColor?: string;
}

type GoToCardProps = GoToCard & {};

const props = defineProps<GoToCardProps>();
</script>
<template>
  <div
    class="go-to-card rounded text-white h-[150px] flex flex-col relative overflow-hidden"
    :style="{ backgroundColor: props.bgColor || '#00dc82' }"
  >
    <div class="body p-3">
      <div class="title font-bold text-lg">{{ props.title }}</div>
    </div>
    <div class="icon absolute right-0 bottom-0 translate-1/3 z-1">
      <Icon
        :icon="props.icon || `famicons:navigate-circle-outline`"
        class="page-not-found-icon"
        height="none"
        :style="{ width: '200px', height: '200px', color: 'white', transform: 'rotate(270deg)' }"
      />
    </div>
    <div class="font-bold text-center mt-auto absolute bottom-0 z-2 w-full">
      <NuxtLink
        :to="props.url"
        class="w-full block p-2 relative bg-[rgba(0, 0, 0, 0.2)] link transition-background-color"
        >Go to</NuxtLink
      >
    </div>
  </div>
</template>
<style scoped>
.link {
  background-color: rgba(0, 0, 0, 0.2);
}

.link:hover {
  background-color: rgba(0, 0, 0, 0.3);
}
</style>
