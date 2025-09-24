<script setup lang="tsx">
import Popover from "primevue/popover";
type ConfirmPopperProps = {
  action: () => void;
};

const props = defineProps<ConfirmPopperProps>();

const isPopperOpen = ref();

const handlePopperToggle = (event: any) => {
  isPopperOpen.value.toggle(event);
};

const handleAction = () => {
  isPopperOpen.value.hide();
  props.action();
};
</script>
<template>
  <Popover ref="isPopperOpen">
    <div class="w-[7rem] text-sm font-bold">
      <div class="title">Are you sure?</div>
      <Button
        size="small"
        class="mt-2 !p-[4px] w-auto !color-[var(--default-failed)]"
        severity="secondary"
        @click="handleAction"
        >Confirm</Button
      >
    </div>
  </Popover>
  <slot :onConfirm="handlePopperToggle" />
</template>
<style></style>
