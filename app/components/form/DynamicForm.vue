<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod';
import { useForm } from 'vee-validate';
import DynamicInput from '../input/DynamicInput.vue';
import type { DynamicField } from '~/types/field';

type DynamicFormProps = {
    schema?: any
    dynamicFormLayoutAttrs?: Record<string, any>
    fieldList: DynamicField[]
}

const emit = defineEmits(["inputChange", "submit"]);

const props = defineProps<DynamicFormProps>()

const { handleSubmit } = useForm({
    ...(props.schema && {
        validationSchema: toTypedSchema(props.schema),
    }),
});

const onSubmit = handleSubmit(values => {
    emit("submit", values);
});

function handleInputChange(e: any) {
    emit("inputChange", e);
}


</script>
<template>
    <div class="dynamic-form-layout">
        <form @submit="onSubmit" class="dynamic-form">
            <div class="dynamic-form-wrapper" v-bind="dynamicFormLayoutAttrs">
                <div class="field-controller" v-for="({ fieldControllerAttributes, ...field }, index) in fieldList"
                    :key="index" v-bind="fieldControllerAttributes">
                    <DynamicInput v-bind="{ index, ...field }" @input-change="handleInputChange" />
                </div>
            </div>
            <slot name="btn-submit" />
        </form>
    </div>
</template>

<style>
::placeholder {
    font-size: 0.9rem;
}
</style>