<script setup lang="ts">
import Loader from './Loader.vue';

</script>
<template>
    <div class="page-load absolute w-full h-full z-[9999999] bg-gray-500/5">
        <div class="flex justify-center items-center w-full h-full">
            <Loader />
        </div>
    </div>
</template>