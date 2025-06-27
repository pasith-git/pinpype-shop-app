<script lang="ts" setup>
import PageNotFound from "./components/PageNotFound.vue";
import SomeThingWentWrong from "./components/SomeThingWentWrong.vue";
const error = useError();
</script>
<template>
  <PageNotFound v-if="error?.message && error.message.toLowerCase().includes('page not found')" />
  <SomeThingWentWrong v-else />
</template>
