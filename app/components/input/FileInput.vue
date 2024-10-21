<script setup lang="ts">
import { ref } from 'vue';
import { acceptFileTypes, maxFileSize } from '~/constants/feature.constant';
import { Icon } from "@iconify/vue";
import { File } from 'buffer';

type FileInputProps = {
    defaultSrc?: string;
};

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
}

onUpdated(() => {
    document.querySelector(".pp-file-input-pc-message")?.remove();
})

</script>

<template>
    <div :class="['flex flex-col items-center']">
        <div
            :class="['flex p-2 items-center', { 'border border-solid rounded border-[var(--default-failed)]': error }]">
            <FileUpload ref="fileUpload" mode="basic" :accept="acceptFileTypes.join(', ')" :maxFileSize="maxFileSize"
                @select="onFileSelect" :chooseButtonProps="{ severity: 'secondary', class: 'text-sm' }"
                :pt="{ pcMessage: { root: { class: `pp-file-input-pc-message` } }, root: { class: 'text-sm' } }">
            </FileUpload>
            <button class="flex p-[7px] items-center ml-3 rounded-[50px] bg-[#EDEDED] text-[var(--default-failed)]"
                v-if="fileUploaded !== null" type="button" @click="onFileClear">
                <Icon icon="fa-solid:times" />
            </button>
        </div>
        <span v-if="error" class="text-sm font-400 text-[var(--default-failed)] mt-2">{{ error }}</span>
    </div>
</template>