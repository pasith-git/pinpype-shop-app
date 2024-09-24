<script setup lang="ts">
import { useResizeObserver } from '@vueuse/core';
import { ref } from 'vue';
import { Tooltip } from 'floating-vue';

const el = ref(null)
const elSize = ref({ width: 0, height: 0 })

useResizeObserver(el, (entries) => {
    const entry = entries[0]
    const { width, height } = entry?.contentRect || { width: 0, height: 0 }
    elSize.value = { width, height }
})

defineProps({
    disabled: {
        type: Boolean,
        default: false,
    },
    limitWidth: {
        type: Number,
        default: 0
    },
    content: {
        type: String,
        required: true
    }
})

defineOptions({
    inheritAttrs: false
})

</script>

<template>
    <template v-if="!disabled">
        <VTooltip :shift="true" :flip="true" strategy="fixed" :auto-hide="false" v-bind="$attrs"
            :disabled="!!limitWidth && elSize.width <= limitWidth">
            <div ref="el" class="available-tooltip grid">
                <slot></slot>
            </div>
            <template #popper>
                {{ content }}
            </template>
        </VTooltip>
    </template>
    <template v-else>
        <slot></slot>
    </template>

</template>