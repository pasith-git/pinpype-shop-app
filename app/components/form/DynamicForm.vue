<script setup lang="ts">
import { toTypedSchema } from "@vee-validate/zod";
import { useForm } from "vee-validate";
import DynamicInput from "../input/DynamicInput.vue";
import type { DynamicField } from "@/types/field";

type DynamicFormProps = {
  schema?: any;
  dynamicFormLayoutAttrs?: Record<string, any>;
  fieldList?: DynamicField[];
  groupFieldList?: { name: string; fieldList: DynamicField[] }[];
};

const inputRefsArray = ref<any>([]);

const emit = defineEmits(["inputChange", "submit", "onInput", "onSearch"]);

const props = defineProps<DynamicFormProps>();

const { handleSubmit, errors } = useForm({
  ...(props.schema && {
    validationSchema: toTypedSchema(props.schema),
  }),
});

const onSubmit = handleSubmit((values) => {
  emit("submit", values);
});

function handleInputChange(e: any) {
  emit("inputChange", e);
}

function handleOnInput(e: any) {
  emit("onInput", e);
}

function handleOnSearch(e: any) {
  emit("onSearch", e);
}
</script>
<template>
  <div class="dynamic-form-layout mt-[1.5rem]">
    <form @submit.prevent="onSubmit" class="dynamic-form">
      <div
        class="dynamic-form-wrapper"
        v-bind="dynamicFormLayoutAttrs"
        v-if="fieldList && fieldList.length > 0"
      >
        <div
          class="field-controller"
          v-for="({ fieldControllerAttributes, ...field }, index) in fieldList"
          :key="index"
          v-bind="fieldControllerAttributes"
        >
          <DynamicInput
            v-bind="{ index, ...field }"
            @input-change="handleInputChange"
            @on-input="handleOnInput"
            @on-search="handleOnSearch"
            :ref="(el) => (inputRefsArray[index] = el)"
          />
        </div>
      </div>
      <div
        :class="[
          'dynamic-form-wrapper relative p-4 border border-[#c6cdd5] border-solid rounded',
          { 'mt-5': groupFieldIndex !== 0 },
        ]"
        v-bind="dynamicFormLayoutAttrs"
        v-if="groupFieldList && groupFieldList.length > 0"
        v-for="(groupField, groupFieldIndex) in groupFieldList"
        :key="groupFieldIndex"
      >
        <div
          class="absolute top-0 left-[15px] -translate-y-[55%] z-100 bg-white px-1 font-bold text-[#868585]"
        >
          {{ toRoman(groupFieldIndex + 1) }}. {{ groupField.name }}
        </div>
        <div
          class="field-controller"
          v-for="({ fieldControllerAttributes, ...field }, index) in groupField.fieldList"
          :key="index"
          v-bind="fieldControllerAttributes"
        >
          <DynamicInput
            v-bind="{ index, ...field }"
            @input-change="handleInputChange"
            @on-input="handleOnInput"
            @on-search="handleOnSearch"
            :ref="(el) => (inputRefsArray[index] = el)"
          />
        </div>
      </div>
      <slot name="under-form" />
      <slot name="btn-submit" />
    </form>
  </div>
</template>

<style>
.p-dialog-header {
  padding-bottom: 0 !important;
}

::placeholder {
  font-size: 0.9rem;
  opacity: 0.5;
}
</style>
