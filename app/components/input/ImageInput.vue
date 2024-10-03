<script setup lang="ts">
import { ref } from "vue";

const src = ref<any>(null);

const emit = defineEmits(["onSelect"]);

function onFileSelect(event: any) {
  const file = event.files[0];
  const reader = new FileReader();

  reader.onload = async (e: any) => {
    src.value = e.target.result;
  };

  reader.readAsDataURL(file);
  emit("onSelect", event?.files?.[0] || "");
}
</script>

<template>
  <FileUpload
    mode="basic"
    @select="onFileSelect"
    customUpload
    auto
    severity="secondary"
    class="p-button-outlined"
  />
  <div class="image-cover flex justify-center w-full">
    <img v-if="src" :src="src" alt="Image" class="mt-2 shadow-md rounded-xl w-55" />
  </div>
</template>
