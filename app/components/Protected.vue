<script setup lang="ts">
import { useAuthStore } from '~/app/store/auth';


const authStore = useAuthStore();
</script>

<template>
    <div v-if="authStore.loading">loading...</div>
    <template v-if="!authStore.loading && authStore.isAuthenticated">
        <router-view></router-view>
    </template>
</template>