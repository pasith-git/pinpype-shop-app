<script lang="ts" setup>
import { Icon } from "@iconify/vue";
type NoPermissionAllowedProps = {
  message?: string;
};

const props = defineProps<NoPermissionAllowedProps>();
</script>
<template>
  <div class="no-permissions-allowed flex flex-col justify-center items-center h-full pb-10">
    <span class="font-bold text-[1.25rem] text-center">{{
      props.message || "You dont have permissions access to this page!"
    }}</span>
    <span class="mt-2">
      <Icon icon="teenyicons:calendar-no-access-solid" class="no-access" />
    </span>
  </div>
</template>
<style>
.no-access {
  color: #d11919;
  width: 2.5em;
  height: 2.5em;
}
</style>
