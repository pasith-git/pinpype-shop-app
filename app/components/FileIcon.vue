<script setup lang="tsx">
import { useToast } from "@/lib/toast/useToast";
import { Icon } from '@iconify/vue';
import { computed, defineProps } from 'vue';
import { apiPath } from '~/constants/api.constant';

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const props = defineProps<{
    filePath: string;
    disableDownloadPopupMessage?: boolean;
}>();

const iconName = computed(() => {
    const extension = getFileExtension(props.filePath);
    switch (extension) {
        case 'pdf':
            return 'vscode-icons:file-type-pdf2';
        case 'doc':
        case 'docx':
            return 'vscode-icons:file-type-word2';
        case 'jpg':
        case 'jpeg':
        case 'png':
            return 'vscode-icons:file-type-image';
        default:
            return 'vscode-icons:file-type-text';
    }
});

async function download() {
    try {
        const filename = getFileName(props.filePath);
        const filePath = props.filePath.replace(/\\/g, "/");
        const res = await $ppFetch<any>(
            apiPath.file.download + `?q=${filePath}`,
            {
                responseType: "blob",
                ignoreResponseError: true,
                method: "get",

            },
        );
        const url = window.URL.createObjectURL(new Blob([res]));
        const link = document.createElement('a');
        link.href = url;
        link.setAttribute("download", filename);
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);

    } catch (e) {
        console.error(e);
        return addToast(JSON.stringify(e), "error");
    }

}

const extension = computed(() => getFileExtension(props.filePath));

const isHovered = ref(false);

</script>

<template>
    <div class="justify-center flex w-full relative">
        <span
            class="text-[0.6rem] font-extrabold absolute text-red-600 top-1 right-0 flex flex-col items-center pointer-events-none"
            v-if="isHovered && !disableDownloadPopupMessage">
            <span>Download</span>
            <span>here !</span>
        </span>
        <button class="file-icon justify-center align-center p-1 st-shadow rounded-md" @mouseover="isHovered = true"
            type="button" @mouseleave="isHovered = false" @click="download">
            <Icon :icon="iconName" height="none" class="w-[27px] h-[27px]" />
            <!-- <span class="extension">{{ extension }}</span> -->
        </button>
    </div>

</template>

<style scoped>
.file-icon {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
}

.extension {
    margin-top: 1px;
    font-size: 12px;
    color: #666;
}
</style>
