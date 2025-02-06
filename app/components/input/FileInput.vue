<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { File } from "buffer";
import { ref } from "vue";
import { acceptFileTypes, maxFileSize } from "~/constants/feature.constant";
import FileIcon from "../FileIcon.vue";
import FileUpload from "primevue/fileupload";
import { isAllowedFileType } from "~/utils/file";

type FileInputProps = {
  filePath?: string;
  originalFileName?: string;
  data?: any;
  errorMessage?: string | boolean;
  fileLabel?: string;
  disableInput?: boolean;
};

const props = defineProps<FileInputProps>();

const fileUpload = ref();
const fileUploaded = ref<File | undefined | null>(null);
const pcMessageRef = ref();
const error = ref();
const emit = defineEmits(["onSelect"]);

const onFileSelect = (e: any) => {
  const file = e?.files?.[0];
  if (isAllowedFileType(file?.name)) {
    fileUploaded.value = file;
    emit("onSelect", file || "");
    error.value = null;
  } else {
    error.value = "Your given file is not allowed";
  }
};

const onFileClear = () => {
  fileUpload.value.clear();
  fileUploaded.value = null;
  emit("onSelect", "");
};

onUpdated(() => {
  document.querySelector(".pp-file-input-pc-message")?.remove();
});
</script>

<template>
  <div class="flex file-input h-full">
    <div
      :class="[
        'flex items-center h-full w-full',
        { 'border border-solid rounded border-[var(--default-failed)]': error || errorMessage },
      ]"
    >
      <div class="flex items-center justify-between w-full">
        <FileUpload
          v-if="!disableInput"
          ref="fileUpload"
          mode="basic"
          :accept="acceptFileTypes.join(', ')"
          :maxFileSize="maxFileSize"
          @select="onFileSelect"
          :chooseButtonProps="{ severity: 'secondary', class: 'text-sm w-[100px] min-w-[100px]' }"
          :pt="{
            pcMessage: { root: { class: `pp-file-input-pc-message` } },
            root: { class: 'text-sm' },
          }"
        >
          <template #filelabel>
            <div
              class="truncate relative"
              :class="{ 'font-bold text-red-500': !fileUploaded?.name }"
              v-ptooltip="{
                content: fileUploaded?.name || fileLabel || '*No file chosen',
                distance: 11,
                popperTriggers: ['hover'],
              }"
            >
              {{ fileUploaded?.name || fileLabel || "*No file chosen" }}
            </div>
          </template>
        </FileUpload>
        <div>
          <template v-if="filePath">
            <FileIcon
              :get-full-name="disableInput"
              :original-file-name="originalFileName"
              :filePath="filePath"
              :data
              disable-download-popup-message
            />
          </template>
          <button
            class="flex p-[7px] items-center ml-3 mr-1 rounded-[50px] bg-[#EDEDED] text-[var(--default-failed)]"
            v-if="fileUploaded !== null"
            type="button"
            @click="onFileClear"
          >
            <Icon icon="fa-solid:times" />
          </button>
        </div>
        <span v-if="error" class="text-sm font-400 text-[var(--default-failed)] ml-1"
          >*{{ error }}</span
        >
      </div>
    </div>
  </div>
</template>

<style>
.p-fileupload-basic {
  flex-wrap: nowrap;
  height: 100%;
  overflow: auto;
}
</style>
