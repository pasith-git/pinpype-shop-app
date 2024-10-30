<script setup lang="ts">
import { useFetchToDoList } from '@/composables/useFetchToDoList';
import ToDoItem from './ToDoItem.vue';

const toDoList = useFetchToDoList();

function removeToDo(id: number) {
    toDoList.value = toDoList.value.filter(data => data.id !== id)
}

</script>

<template>
    <div class="todo-list flex flex-col gap-y-3">
        <ToDoItem v-for="(todo, index) in toDoList" :key="todo.id" v-bind="todo" :no="index + 1" @delete="removeToDo" />
    </div>
</template>