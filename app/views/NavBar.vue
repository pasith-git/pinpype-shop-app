<script setup lang="ts">
import { ref } from "vue";
import UserDropdown from "~/components/dropdown/UserDropdown.vue";
import LangDropdown from "~/components/LangDropdown.vue";
import { Icon } from "@iconify/vue";

const vDropdownRef = ref<any>(null);

onMounted(() => {
  const arrowElement = vDropdownRef.value?.$refs?.popperContent?.$refs?.arrow;
  arrowElement.remove();
});
</script>

<template>
  <div class="nav-bar flex min-h-[52.5px] st-shadow items-center bg-[var(--default-bp-main-color)]">
    <div class="nav-bar-fixed w-full flex items-center mx-4">
      <div class="nav-bar-left-panel grow">
        <ul class="nav-bar-menu flex gap-1 font-bold items-center gap-x-6 text-white">
          <li class="nav-bar-item">
            <NuxtLink to="/"
              ><div class="flex items-end gap-x-1">
                <Icon
                  icon="fa:home"
                  height="none"
                  :style="{ width: '20px', height: `24px` }"
                /><span>Home</span>
              </div></NuxtLink
            >
          </li>
          <li class="nav-bar-item">
            <NuxtLink to="/about-us">
              <div class="flex items-end gap-x-1">
                <Icon
                  icon="ep:warning-filled"
                  height="none"
                  :style="{ width: '20px', height: `24px` }"
                /><span>ຊ່ວຍເຫລືອ/ຄູ່ມື</span>
              </div>
            </NuxtLink>
          </li>
          <li class="nav-bar-item">
            <NuxtLink to="/contact-us"
              ><div class="flex items-end gap-x-1">
                <Icon
                  icon="fluent:call-24-filled"
                  height="none"
                  :style="{ width: '20px', height: `24px` }"
                /><span>Bill Payment Team</span>
              </div></NuxtLink
            >
          </li>
        </ul>
      </div>
      <div class="nav-bar-right-panel flex items-center">
        <!-- <div class="lang-dropdown mr-3">
          <LangDropdown />
        </div> -->
        <div class="mr-3 font-bold text-white">LA</div>
        <VDropdown :distance="5" :skidding="-65" ref="vDropdownRef" auto-hide>
          <button class="user-options flex items-center text-white">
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
<style>
.btn-lang-switcher {
  color: white;
}
</style>
