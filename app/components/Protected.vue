<script setup lang="ts">
import { useAuthStore } from '~/store/auth';

<<<<<<< HEAD
// Access the data set in middleware
const authStore = useAuthStore(); 
watch(() => authStore.loading, (newVal) => {
  console.log('Loading state:', newVal);
});
console.log("test");
</script>

<template>
        <div v-if="authStore.loading">
    <!-- Loading screen -->
    <div class="loading-screen">
      Loading...
    </div>
  </div>
  <div v-if="!authStore.loading">
    <!-- Loading screen -->
    <div class="loading-screen">
      Done
    </div>
  </div> 
=======

const authStore = useAuthStore();
</script>

<template>
    <div v-if="authStore.loading">loading...</div>
    <template v-if="!authStore.loading && authStore.isAuthenticated">
        <router-view></router-view>
    </template>
>>>>>>> d1a32043cf5031c557e4521582cd168307d1b1b2
</template>