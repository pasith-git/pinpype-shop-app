<script setup lang="ts">
import LeftSideBar from './components/layout/LeftSideBar.vue';
import NavBar from './components/layout/NavBar.vue';
</script>



<template>
  <NuxtRouteAnnouncer />
  <div class="pinpype-base h-full flex">
        <div class="left-panel">
            <LeftSideBar/>
        </div>
        <div class="right-panel grow flex flex-col overflow-hidden">
            <NavBar/>
            <div class="main-content p-2 overflow-auto grow">
                <NuxtPage/>
            </div>
        </div>
    </div>
</template>