<script setup lang="ts">
import { ref, watch } from 'vue';

const awesome = ref(true)

function warn(message: string, event: MouseEvent) {
  console.log(message, event)
}

import ToTestBox from './ToTestBox.vue';
const count = ref(0)

</script>

<template>
  <button @click="awesome = !awesome">Toggle</button>

  <h1 v-if="awesome">Vue is awesome!</h1>
  <h1 v-else>Oh no 😢</h1>

  <button @click.self="(event) => warn('Form cannot be submitted yet.', event)">
    Submit
  </button>

  <form novalidate>
    <input type="email" name="email" />
    <button>Sign up for newsletter</button>
  </form>

  <ToTestBox ref="count" />
</template>