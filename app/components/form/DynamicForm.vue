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

const props = defineProps<DynamicFormProps>()

const { handleSubmit } = useForm({
    ...(props.schema && {
        validationSchema: toTypedSchema(props.schema),
    }),
});

const onSubmit = handleSubmit(values => {
    alert(JSON.stringify(values, null, 2));
});

</script>
<template>
    <div class="dynamic-form-layout">
        <form @submit="onSubmit" class="dynamic-form">
            <div class="dynamic-form-wrapper" v-bind="dynamicFormLayoutAttrs">
                <div class="field-controller" v-for="({ fieldControllerAttributes, ...field }, index) in fieldList"
                    :key="index" v-bind="fieldControllerAttributes">
                    <DynamicInput v-bind="field" />
                </div>
            </div>
            <slot name="btn-submit">

            </slot>
        </form>
    </div>
</template>

<style>
::placeholder {
    font-size: 0.9rem;
}
</style>