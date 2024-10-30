<script setup lang="ts">
import { useAttrs } from 'vue';


type TextField = {
    label?: string
    prefixIconClass?: string
    subfixIconClass?: string
    errorMessage?: string
    inputFieldAttributes?: Record<string, any>
    inputAttributes?: Record<string, any>
}

const model = defineModel({ default: "" });
defineProps<TextField>()
</script>

<template>
    <div class="text-field flex flex-col justify-center">
        <div :class="{ label: `label-${label}` }" v-if="label">{{ label }}</div>
        <div class="input-field h-full bg-white border border-solid border-[#CBCBCB] flex"
            :class="{ 'border-red': errorMessage }" v-bind="inputFieldAttributes">
            <div class="icon p-1 flex items-center" v-if="prefixIconClass">
                <span :class="prefixIconClass" />
            </div>
            <input type="input" v-model="model" class="border-none rounded-inherit w-full h-full p-1.5"
                v-bind="inputAttributes" />
            <div class="icon p-1 flex items-center" v-if="subfixIconClass">
                <span :class="subfixIconClass" />
            </div>
        </div>
        <div class="error-message text-red text-sm break-all" v-if="errorMessage">{{ errorMessage }}</div>
    </div>
</template>