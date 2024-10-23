<!-- TextWithTooltip.vue -->
<template>
    <div class="text-container" @mouseover="showTooltip" @mouseleave="hideTooltip" ref="textContainer">
        <span ref="textElement" class="ellipsis">{{ text }}</span>
        <Tt v-if="isTruncated" :text="text" />
    </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue';
import Tt from './Tt.vue';

const props = defineProps({
    text: String,
});

const textElement = ref(null);
const textContainer = ref(null);
const isTruncated = ref(false);

const checkTruncation = () => {
    if (textElement.value && textContainer.value) {
        isTruncated.value = textElement.value.scrollWidth > textContainer.value.clientWidth;
    }
};

onMounted(() => {
    checkTruncation();
});

watch(() => props.text, () => {
    checkTruncation();
});
</script>

<style scoped>
.text-container {
    position: relative;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
    /* Set a fixed width for ellipsis effect */
}

.ellipsis {
    display: block;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
}
</style>