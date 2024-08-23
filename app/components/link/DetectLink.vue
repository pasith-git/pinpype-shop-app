<script setup lang="ts">
import { RouterLink } from 'vue-router';
type DetectLinkProps = {
    to?: string
}
defineProps<DetectLinkProps>()
defineSlots<any>()
defineOptions({
    inheritAttrs: false,
})

</script>

<template>
    <template v-if="to">
        <router-link :to v-slot="routerLinkSlots">
            <slot v-bind="{ ...$attrs, ...routerLinkSlots }"></slot>
        </router-link>
    </template>
    <template v-else>
        <slot />
    </template>
</template>