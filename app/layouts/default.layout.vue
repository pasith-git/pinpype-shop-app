<script setup lang="ts">
import LeftSideBar from '~/components/sections/LeftSideBar.vue';
import NavBar from '~/components/sections/NavBar.vue';
import { useAuthStore } from '~/store/auth';

// Access the data set in middleware
const authStore = useAuthStore();

</script>

<template>

    <div class="pinpype-base h-full flex">
        <div v-if="authStore.loading">
            <router-view name="loading">
            </router-view>
        </div>
        <template v-if="!authStore.loading && authStore.isAuthenticated">
            <div class="left-panel">
                <LeftSideBar />
            </div>
            <div class="right-panel grow flex flex-col overflow-hidden">
                <NavBar />
                <div class="main-content p-2 overflow-auto grow">
                    <router-view></router-view>
                </div>
            </div>
        </template>
    </div>
</template>