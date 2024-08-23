<script setup lang="ts">
type ToDoItemProps = {
    no: number;
    id: number;
    title: string;
}
const props = defineProps<ToDoItemProps>()
const emit = defineEmits(["edit", "delete", "seeMore"])

function removeToDoItem(id: number) {
    emit("delete", id)
}

</script>

<template>
    <div class="todo-item flex bg-white border rounded p-2 items-center">
        <div class="no">{{ props.no }}.</div>
        <div class="title ml-1 flex-1">
            {{ props.title }}.
        </div>
        <div class="tool-list ml-3 flex gap-x-1.5">
            <button class="flex text-sm">
                <span class="i-fa6-solid:circle-arrow-down"></span>
            </button>
            <button class="flex color-green text-sm">
                <span class="i-fa6-solid:pen"></span>
            </button>
            <button class="flex color-red text-sm" @click="removeToDoItem(props.id)">
                <span class="i-fa6-regular:circle-xmark"></span>
            </button>

        </div>
    </div>
</template>