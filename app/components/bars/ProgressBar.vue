<script setup>
const props = defineProps({
  progress: {
    type: Number,
    default: 0,
  },
  name: {
    type: String,
  },
});
</script>
<template>
  <div class="progress-bar-container trello-shadow">
    <div class="progress-bar" :style="{ width: `${progress}%` }">
      <span class="ml-3 font-bold loading">{{ name || "loading" }}...</span>
    </div>
  </div>
</template>

<style scoped>
.loading {
  clip-path: inset(0 1.5ch 0 0);
  animation: l 1s steps(4, jump-none) infinite;
}

@keyframes l {
  to {
    clip-path: inset(0);
  }
}

.progress-bar-container {
  width: 100%;
  background-color: #e0e0e0;
  height: 35px;
  border-radius: 5px;
  overflow: hidden;
}

.progress-bar {
  display: flex;
  align-items: center;
  height: 100%;
  background-color: #76c7c0;
  width: 0;
  transition: width 0.1s ease-in-out;
}
</style>
