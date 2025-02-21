<script setup lang="ts">
type Spinner01Props = {
  loaderAttributes?: any;
};

defineProps<Spinner01Props>();
</script>

<template>
  <div class="flex justify-center items-center">
    <div class="loader" v-bind="loaderAttributes"></div>
  </div>
</template>

<style scoped>
.loader {
  width: 35px;
  height: 35px;
  padding: 6px;
  aspect-ratio: 1;
  border-radius: 50%;
  background: #25b09b;
  --_m: conic-gradient(#0000 10%, #000), linear-gradient(#000 0 0) content-box;
  -webkit-mask: var(--_m);
  mask: var(--_m);
  -webkit-mask-composite: source-out;
  mask-composite: subtract;
  animation: l3 500ms infinite linear;
}

@keyframes l3 {
  to {
    transform: rotate(1turn);
  }
}
</style>
