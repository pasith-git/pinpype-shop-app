<script setup lang="ts">
import { createToDoSchema } from '@/schemas/toDo.schema';
import { toTypedSchema } from '@vee-validate/zod';
import { useField, useForm } from 'vee-validate';
import { defineExpose, ref } from 'vue';
import TextAreaField from '../field/TextAreaField.vue';
import TextField from '../field/TextField.vue';

const { values, handleSubmit, errors } = useForm({
    validationSchema: toTypedSchema(createToDoSchema),
    initialValues: {
        title: "",
        context: "",
    }
});

const { value: title, errorMessage: titleErrorMessage } = useField("title", {
});
const { value: context, errorMessage: contextErrorMessage } = useField("context");

const formInputData = ref({
    title,
    context
});

const onSubmit = handleSubmit((values: any) => {
    formInputData.value = values
})

defineExpose({
    title,
    context
})

</script>

<template>
    <form class="todo-form bg-white rounded p-2" @submit="onSubmit">
        <div class="todo-form-header underline font-bold">To-do form</div>
        <TextField v-model="title" :label="`title`" :icon-class="`i-ri:ball-pen-fill`"
            :input-attributes="{ placeholder: `title`, name: `title` }" :error-message="titleErrorMessage" />
        <TextAreaField v-model="context" :label="`context`" :icon-class="`i-ri:ball-pen-fill`"
            :input-attributes="{ placeholder: `context`, name: `context` }" :error-message="contextErrorMessage" />
        <button class="p-2 bg-[#10b948] rounded mt-2 w-full text-white font-bold">Submit</button>
    </form>
</template>