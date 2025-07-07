<script setup lang="ts">
import { Icon } from "@iconify/vue";
import { File } from "buffer";
import FileUpload from "primevue/fileupload";
import { ref } from "vue";
import { maxFileSize } from "~/constants/feature.constant";
import type { DynamicFieldType } from "~/types/field";
import FileIcon from "../FileIcon.vue";

type FileInputProps = {
  inputType?: DynamicFieldType;
  filePath?: string;
  originalFileName?: string;
  data?: any;
  errorMessage?: string | boolean;
  fileLabel?: string;
  disableInput?: boolean;
  inputValue?: any;
};

const props = defineProps<FileInputProps>();

const fileUpload = ref();
const fileUploaded = ref<File | undefined | null>(null);
const pcMessageRef = ref();
const error = ref();
const emit = defineEmits(["onSelect"]);

const onFileSelect = (e: any) => {
  const file = e?.files?.[0];
  fileUploaded.value = file;
  emit("onSelect", file || "");
  error.value = null;
  /* if (isAllowedFileType(file?.name)) {
    fileUploaded.value = file;
    emit("onSelect", file || "");
    error.value = null;
  } else {
    error.value = "Your given file is not allowed";
  } */
};

const onFileClear = () => {
  fileUpload.value?.clear();
  fileUploaded.value = null;
  emit("onSelect", "");
};

watch(
  () => props.inputValue,
  (v) => {
    if (v) {
      onFileSelect({
        files: [v],
      });
    } else {
      onFileClear();
    }
  },
  {
    deep: true,
    immediate: true,
  },
);

onUpdated(() => {
  document.querySelector(".pp-file-input-pc-message")?.remove();
});
</script>

<template>
  <div class="file-input h-full">
    <div>
      <div class="grid grid-cols-1 md-grid-cols-3 md:gap-x-3">
        <div
          class="flex"
          :class="{
            'col-span-full': !(fileUploaded?.name || filePath) || props.inputType === 'file2',
          }"
        >
          <FileUpload
            :disabled="disableInput"
            mode="basic"
            ref="fileUpload"
            :maxFileSize="maxFileSize"
            @select="onFileSelect"
            :chooseButtonProps="{
              severity: 'secondary',
              class: 'text-sm w-[100px] min-w-[100px] file-upload-btn',
            }"
            :pt="{
              pcMessage: { root: { class: `pp-file-input-pc-message` } },
              root: { class: 'text-sm' },
            }"
          >
            <template #filelabel>
              <div
                class="truncate relative font-bold"
                :class="{ 'text-red-500': !fileUploaded?.name }"
                v-ptooltip="{
                  content: fileUploaded?.name || fileLabel || '*ບໍ່ໄດ້ເລືອກໄຟລ໌',
                  distance: 11,
                  popperTriggers: ['hover'],
                  flip: true,
                  shift: true,
                }"
              >
                {{ fileUploaded?.name || fileLabel || "*ບໍ່ໄດ້ເລືອກໄຟລ໌" }}
              </div>
              <button
                class="flex p-[7px] items-center ml-3 mr-1 rounded-[50px] bg-[#EDEDED] text-[var(--default-failed)]"
                v-if="fileUploaded !== null"
                type="button"
                @click="onFileClear"
              >
                <Icon icon="fa-solid:times" />
              </button>
            </template>
          </FileUpload>
        </div>

        <template v-if="filePath">
          <div class="md-col-span-2">
            <FileIcon
              :get-full-name="disableInput"
              :original-file-name="originalFileName"
              :filePath="filePath"
              :data
              disable-download-popup-message
            />
          </div>
        </template>
      </div>

      <span v-if="error" class="text-sm font-400 text-[var(--default-failed)] ml-1"
        >*{{ error }}</span
      >
    </div>
  </div>
</template>

<style>
.p-fileupload-basic {
  flex-wrap: nowrap !important;
  height: 100%;
  overflow: auto;
}
</style>
