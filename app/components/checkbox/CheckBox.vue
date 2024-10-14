<script setup lang="tsx">
import Tooltip from '../tooltips/Tooltip.vue';

const isChecked = ref(false);
const emits = defineEmits(["onChange"]);


function handleCheckBoxChange(e: any) {
    isChecked.value = e;
    emits("onChange", e)
}
</script>
<template>
    <div class="pp-checkbox flex items-center">
        <Tooltip :content="`set null`" theme="customized-set-null" class="tooltip-set-null" ref="vTooltipRef"
            :distance="10">
            <Checkbox :model-value="isChecked" @update:model-value="handleCheckBoxChange" binary variant="filled"
                :class="{ 'items-center': true }" :pt="{
                    checkbox: {
                        background: 'red',
                    }

                }" />
        </Tooltip>
    </div>

</template>

<style>
.pp-checkbox .p-checkbox-checked.p-variant-filled .p-checkbox-box {
    border-color: var(--default-failed);
    background-color: var(--default-failed);
}

.pp-checkbox .p-checkbox-checked.p-variant-filled:hover .p-checkbox-box {
    border-color: var(--default-failed);
    background-color: var(--default-failed) !important;
}

.v-popper--theme-customized-set-null .v-popper__inner {
    padding: 5px !important;
}
</style>