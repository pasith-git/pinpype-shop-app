<script setup lang="ts">
import LeftSideBar from '~/components/sections/LeftSideBar.vue';
import NavBar from '~/components/sections/NavBar.vue';

const nuxtApp = useNuxtApp()

// Access the data set in middleware
const user = nuxtApp.ssrContext?.event.context.tset || {}
console.log(user);
</script>

<template>
    <div class="pinpype-base h-full flex">
        <div class="left-panel">
            <LeftSideBar />
        </div>
        <div class="right-panel grow flex flex-col overflow-hidden">
            <NavBar />
            <div class="main-content p-2 overflow-auto grow">
                <router-view></router-view>
            </div>
        </div>
    </div>
</template>