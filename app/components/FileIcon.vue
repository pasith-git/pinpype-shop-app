<script setup lang="tsx">
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import { computed } from "vue";
import { getFileExtension, openNewTab } from "~/utils/file";

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const props = defineProps<{
  filePath: string;
  originalFileName?: string;
  disableDownloadPopupMessage?: boolean;
  getFullName?: boolean;
}>();

const iconName = computed(() => {
  const extension = getFileExtension(props.filePath);
  switch (extension) {
    case "pdf":
      return "vscode-icons:file-type-pdf2";
    case "doc":
    case "docx":
      return "vscode-icons:file-type-word2";
    case "jpg":
    case "jpeg":
    case "png":
      return "vscode-icons:file-type-image";
    default:
      return "bx:file";
  }
});

async function download() {
  /* try {
    const filename = getFileName(props.originalFileName || props.filePath);
    const filePath = props.filePath.replace(/\\/g, "/");
    const res = await $ppFetch<any>(apiPath.file.download + `?q=${filePath}`, {
      responseType: "blob",
      ignoreResponseError: true,
      method: "get",
    });
    const url = window.URL.createObjectURL(new Blob([res]));
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (e) {
    console.error(e);
    return addToast(JSON.stringify(e), "error");
  } */
  openNewTab(props.filePath);
}

const extension = computed(() => getFileExtension(props.filePath));

const isHovered = ref(false);
</script>

<template>
  <div class="flex relative">
    <span
      class="text-[0.6rem] font-extrabold absolute text-red-600 top-1 right-0 flex flex-col items-center pointer-events-none"
      v-if="isHovered && !disableDownloadPopupMessage"
    >
      <span>Download</span>
      <span>here !</span>
    </span>
    <button
      class="file-icon font-bold w-full"
      @mouseover="isHovered = true"
      type="button"
      @mouseleave="isHovered = false"
      @click="download"
    >
      <div class="flex py-1 px-3 st-shadow rounded-md">
        <span class="whitespace-nowrap"> ເປີດເອກະສານ</span>
        <span>|</span>
        <div
          class="flex truncate"
          v-ptooltip="{
            content: props.originalFileName || '',
            popperTriggers: ['hover'],
            placement: 'top',
          }"
        >
          <div class="overflow-hidden flex items-center mr-2 file-title max-w-full">
            <div class="truncate">{{ props.originalFileName }}</div>
          </div>
          <Icon :icon="iconName" height="none" class="w-[27px] h-[27px]" />
        </div>
      </div>

      <!-- <span class="extension">{{ extension }}</span> -->
    </button>
  </div>
</template>

<style scoped>
.file-icon {
  flex-direction: column;
  align-items: center;
  background-color: white;
}

.extension {
  margin-top: 1px;
  font-size: 12px;
  color: #666;
}
</style>
