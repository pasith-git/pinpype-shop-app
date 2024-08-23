<script setup lang="ts">
import { ref } from 'vue';

const props = defineProps({
    test: {
        type: String,
    }
})

const count = ref(0)

count.value += 10

defineExpose({
    count
})

</script>

<template>{{ props.test }}</template>