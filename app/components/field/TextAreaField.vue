<script setup lang="ts">

type TextAreaField = {
    label?: string
    errorMessage?: string
    inputFieldAttributes?: Record<string, any>
    inputAttributes?: Record<string, any>
}

const model = defineModel({ default: "" });
defineProps<TextAreaField>()

</script>

<template>
    <div class="text-area-field flex flex-col">
        <div :class="{ label: `label-${label}` }" v-if="label">{{ label }}</div>
        <div class="input-field rounded bg-white border border-solid border-[#CBCBCB] flex"
            :class="{ 'border-red': errorMessage }" v-bind="inputFieldAttributes">
            <textarea v-model="model" class="border-none w-full rounded h-full p-1.5 resize-none"
                v-bind="inputAttributes"></textarea>
        </div>
        <div class="error-message text-red text-sm break-all" v-if="errorMessage">{{ errorMessage }}</div>
    </div>
</template>