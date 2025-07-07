<script setup lang="tsx">
const isChecked = ref(false);
const emits = defineEmits(["onChange"]);

function handleCheckBoxChange(e: any) {
  isChecked.value = e;
  emits("onChange", e);
}
</script>
<template>
  <div class="pp-checkbox flex items-center">
    <div
      :distance="10"
      v-ptooltip="{
        ariaId: 'checkbox-removal',
        content: 'remove',
        popperTriggers: ['hover'],
        distance: 10,
        placement: 'top',
      }"
    >
      <Checkbox
        :model-value="isChecked"
        @update:model-value="handleCheckBoxChange"
        binary
        variant="filled"
        :class="{ 'items-center': true }"
        :pt="{
          checkbox: {
            background: 'red',
          },
        }"
      />
    </div>
  </div>
</template>

<style>
.pp-checkbox .p-checkbox-checked.p-variant-filled .p-checkbox-box {
  border-color: var(--default-failed) !important;
  background-color: var(--default-failed) !important;
}

.pp-checkbox .p-checkbox-checked.p-variant-filled:hover .p-checkbox-box {
  border-color: var(--default-failed) !important;
  background-color: var(--default-failed) !important;
}

.v-popper--theme-customized-set-null .v-popper__inner {
  padding: 5px !important;
}
</style>
