<script setup lang="ts">
import { Icon } from "@iconify/vue";
type TrueOrFalseProps = {
    trueOrFalse?: boolean;
}
defineProps<TrueOrFalseProps>();
</script>
<template>
    <div class="true-or-false flex justify-center items-center h-[20px]">
        <Icon icon="humbleicons:check-circle" v-if="!!trueOrFalse === true" height="none"
            :style="{ width: '20px', height: '20px', color: '#2CC76B' }" />
        <Icon icon="humbleicons:times-circle" v-if="!!trueOrFalse !== true" height="none"
            :style="{ width: '20px', height: '20px', color: 'var(--default-failed)' }" />
    </div>
</template>