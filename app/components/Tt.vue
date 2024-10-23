<!-- Tooltip.vue -->
<template>
    <div class="tooltip" v-if="visible" :style="{ top: `${top}px`, left: `${left}px` }">
        {{ text }}
    </div>
</template>

<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps({
    text: String,
});

const visible = ref(false);
const top = ref(0);
const left = ref(0);

const showTooltip = (event) => {
    visible.value = true;
    top.value = event.clientY + 10; // Offset from the cursor
    left.value = event.clientX + 10; // Offset from the cursor
};

const hideTooltip = () => {
    visible.value = false;
};

onMounted(() => {
    window.addEventListener('mousemove', showTooltip);
});

onBeforeUnmount(() => {
    window.removeEventListener('mousemove', showTooltip);
});
</script>

<style scoped>
.tooltip {
    position: absolute;
    background-color: rgba(0, 0, 0, 0.75);
    color: white;
    padding: 5px;
    border-radius: 3px;
    z-index: 1000;
}
</style>