<script setup lang="ts">
import { useAuthStore } from '~/store/auth';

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
</template>