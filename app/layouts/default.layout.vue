<script setup lang="ts">
import LeftSideBar from '~/components/sections/LeftSideBar.vue';
import NavBar from '~/components/sections/NavBar.vue';

<<<<<<< HEAD
// Access the data set in middleware
=======

>>>>>>> d1a32043cf5031c557e4521582cd168307d1b1b2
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