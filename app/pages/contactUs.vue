<script setup lang="ts">
import { usePreAuthStore } from "~/store/preAuth";

const preAuthStore = usePreAuthStore();

const phone = "+8562056242598"; // your number
const pretty = "(+856) 20 56242598";
</script>

<template>
  <a :href="`tel:${phone}`">Call {{ pretty }}</a>
</template>
