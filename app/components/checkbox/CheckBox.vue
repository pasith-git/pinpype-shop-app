<script setup lang="tsx">
const isChecked = ref(false);
const emits = defineEmits(["onChange"]);

function handleCheckBoxChange(e: any) {
    isChecked.value = e;
    emits("onChange", e)
}
</script>
<template>
    <div class="pp-checkbox">
        <Checkbox :model-value="isChecked" @update:model-value="handleCheckBoxChange" binary variant="filled"
            :class="{ 'items-center': true }" :pt="{
                icon: {
                    checkbox: {
                        background: 'red',
                    }
                }

            }" />
    </div>
</template>

<style>
.pp-checkbox .p-checkbox-box {
    border-radius: 10px !important;
}
</style>