<script setup lang="tsx">
import { Icon } from "@iconify/vue";

const refreshPage = () => {
  window.location.reload();
};
</script>
<template>
  <div class="no-permissions-allowed flex flex-col justify-center items-center h-full pb-10">
    <span class="font-bold text-[2rem] text-center">Something went wrong!!!</span>
    <span class="mt-3 px-3 text-[1.5rem] py-2 rounded-[50px] amazon-shadow">
      <Icon
        icon="streamline-ultimate:smiley-wrong"
        class="page-not-found-icon"
        height="none"
        :style="{ width: '50px', height: '50px' }"
      />
    </span>
    <button to="/" class="mt-2 font-bold text-lg text-blue-500" @click="refreshPage">
      Refresh page (F5)
    </button>
  </div>
</template>
<style>
.page-not-found-icon {
  color: #d11919;
  width: 2.5em;
  height: 2.5em;
}
</style>
