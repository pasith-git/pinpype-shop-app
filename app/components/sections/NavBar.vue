<script setup lang="ts">
import UserDropdown from "../dropdown/UserDropdown.vue";
import { useTemplateRef } from "vue";
import { ref } from "vue";
const input = ref<any>(null);

onMounted(() => {
  const arrowElement = input.value?.$refs?.popperContent?.$refs?.arrow;
  arrowElement.remove();
});
</script>

<template>
  <div class="nav-bar flex min-h-[52.5px] st-shadow items-center">
    <div class="nav-bar-fixed w-full flex items-center mx-4">
      <div class="nav-bar-left-panel grow">
        <ul class="nav-bar-menu flex gap-1 font-bold">
          <li class="nav-bar-item"><button>Home</button></li>
          <span class="divider font-bold leading-none flex items-center">|</span>
          <li class="nav-bar-item"><button>contact</button></li>
        </ul>
      </div>
      <div class="nav-bar-right-panel flex items-center">
        <VDropdown :distance="5" :skidding="-65" ref="input">
          <button class="user-options flex items-center">
            <span class="i-fa6-regular:circle-user text-2xl" />
          </button>
          <template #popper="{ hide }">
            <UserDropdown @hide="hide" />
          </template>
        </VDropdown>
      </div>
    </div>
  </div>
</template>
