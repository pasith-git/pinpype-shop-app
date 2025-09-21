<script setup lang="ts">
import { toTypedSchema } from "@vee-validate/zod";
import { useForm } from "vee-validate";
import DynamicInput from "../input/DynamicInput.vue";
import type { DynamicField } from "@/types/field";
import { toRoman } from "~/utils/number";

type DynamicFormProps = {
  schema?: any;
  dynamicFormLayoutAttrs?: Record<string, any>;
  fieldList?: DynamicField[];
  groupFieldList?: { name: string; fieldList: DynamicField[] }[];
};

const inputRefsArray = ref<any>([]);

const emit = defineEmits(["inputChange", "submit", "onInput", "onSearch"]);

const props = defineProps<DynamicFormProps>();
const fieldList = toRef(props, "fieldList", []);
const groupFieldList = toRef(props, "groupFieldList", []);
const schema = ref(props.schema);

const typedSchema = computed(() => {
  return schema.value ? toTypedSchema(schema.value) : undefined;
});

const { handleSubmit, resetForm, ...forms } = useForm({
  validationSchema: typedSchema,
  initialValues: {},
  initialErrors: {},
});

watch(
  () => props.schema,
  (v) => {
    schema.value = v;
    resetForm({
      values: {
        ...fieldList.value.reduce(
          (acc, item) => {
            acc[item.name] = item.value;
            return acc;
          },
          {} as Record<string, string>,
        ),
        ...groupFieldList.value.reduce(
          (acc, group) => {
            group.fieldList.forEach((field) => {
              acc[field.name] = field.value;
            });
            return acc;
          },
          {} as Record<string, any>,
        ),
      },
      errors: {},
    });
  },
);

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

const resetError = (index: number) => {
  resetForm();
};

// Expose both methods
defineExpose({ resetError, resetForm });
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
        <div v-if="$slots['btn-submit-2']">
          <slot name="btn-submit-2" />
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
  padding: 10px 1.05rem !important;
  box-shadow:
    0 1px 3px 0 rgba(0, 0, 0, 0.2),
    0 0 0 1px rgba(0, 0, 0, 0.04);
  margin-bottom: 3px;
}

::placeholder {
  font-size: 0.9rem;
  opacity: 0.5;
}
</style>
