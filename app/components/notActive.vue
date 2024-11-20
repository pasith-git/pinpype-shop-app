<script lang="ts" setup>
import { Icon } from "@iconify/vue";
</script>
<template>
  <div class="grid place-items-center w-full h-full">
    <div class="no-permissions-allowed flex flex-col justify-center items-center h-full pb-10">
      <span class="font-bold text-[2rem] text-center">Your account is unactivated!</span>
      <span class="mt-3 px-3 text-[1.5rem] py-2 rounded-[50px] amazon-shadow">
        <Icon
          icon="lucide:search-x"
          class="page-not-found-icon"
          height="none"
          :style="{ width: '50px', height: '50px' }"
        />
      </span>
    </div>
  </div>
</template>
<style>
.page-not-found-icon {
  color: #d11919;
  width: 2.5em;
  height: 2.5em;
}
</style>
