<script setup lang="ts">
import { ref } from "vue";
import { Icon } from "@iconify/vue";
import Button from "primevue/button";

type ImageInputProps = {
  defaultSrc?: string;
  disabled?: boolean;
};

const src = ref<any>(null);
defineProps<ImageInputProps>();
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

function onRemoveImage() {
  src.value = null;
  emit("onSelect", "");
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
    <img
      v-if="src || defaultSrc"
      :src="src || defaultSrc"
      alt="Image"
      class="mt-2 shadow-md rounded-xl w-55"
    />
  </div>
  <div class="flex justify-center mt-2">
    <Button size="small" severity="danger" type="button" @click="onRemoveImage" v-if="src">
      Remove
    </Button>
  </div>
</template>
