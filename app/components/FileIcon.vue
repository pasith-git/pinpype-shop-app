<script setup lang="tsx">
import { defineProps, computed } from 'vue';
import { Icon } from '@iconify/vue';
import { apiPath } from '~/constants/api.constant';

const { $ppFetch } = useNuxtApp();

// Define props for the component
const props = defineProps<{
    extension: string;
    size?: number;
    color?: string;
}>();

// Compute the icon name based on the file extension
const iconName = computed(() => {
    switch (props.extension.toLowerCase()) {
        case 'pdf':
            return 'mdi:file-pdf';
        case 'doc':
        case 'docx':
            return 'mdi:file-word';
        case 'jpg':
        case 'jpeg':
        case 'png':
            return 'mdi:file-image';
        default:
            return 'mdi:file';
    }
});

async function download() {
    await $ppFetch<any>(
        apiPath.file.download + "/" + "13" + "/document?url='https://raw.githubusercontent.com/dscape/spell/master/test/resources/big.txt'",
        {
            ignoreResponseError: true,
            method: "get",
        },
    );
}
</script>

<template>
    <div class="file-icon justify-center w-full align-center p-1" :title="props.extension" style="text-align: center;">
        <Icon :icon="iconName" height="none" class="w-[30px] h-[30px]" />
        <button @click="download">click</button>
        <span class="extension">{{ props.extension }}</span>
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
