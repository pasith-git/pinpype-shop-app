<script setup lang="ts">
import { Icon } from "@iconify/vue";
import DatePicker from "primevue/datepicker";
import IconField from "primevue/iconfield";
import InputNumber from "primevue/inputnumber";
import InputText from "primevue/inputtext";
import Password from "primevue/password";
import Textarea from "primevue/textarea";
import { useField } from "vee-validate";
import { ref, toRef } from "vue";
import type { DynamicField } from "~/types/field";

const emit = defineEmits(["inputChange"]);

const allProps = defineProps<Omit<DynamicField, "fieldControllerAttributes">>();

const { inputAttributes, options, value, rule, ...restProps } = allProps;

const name = toRef(restProps, "name");

const {
  value: inputValue,
  errorMessage,
  handleChange,
  handleBlur,
  meta,
} = useField(name, rule, {
  initialValue: value,
});

const isFocus = ref(false);
/* handling input sort type */
function handleSort(inputSortValue: string) {
  switch (inputSortValue) {
    case "asc":
      inputValue.value = "";
      break;
    case "desc":
      inputValue.value = "asc";
      break;
    default:
      inputValue.value = "desc";
  }
  emit("inputChange", { name: name.value, value: inputValue.value });
}

const handleInputChange = (e: any) => {
  inputValue.value = e;
  emit("inputChange", { name: name.value, value: e });
};
</script>

<template>
  <div class="field">
    <template v-if="type === 'string'">
      <label :for="name" class="mb-1 block font-bold text-sm" v-if="type === 'string'">{{
        label
      }}</label>
      <IconField>
        <InputText
          :id="name"
          fluid
          :model-value="inputValue"
          v-bind="{ ...restProps, ...inputAttributes }"
          @update:model-value="handleInputChange"
          @blur="handleBlur"
          :invalid="!!errorMessage"
          :class="{ 'p-success': !errorMessage && inputValue }"
        />
      </IconField>
    </template>
    <template v-if="type === 'number'">
      <label :for="name" class="mb-1 block font-bold text-sm">{{ label }}</label>
      <IconField>
        <InputNumber
          :id="name"
          fluid
          :format="true"
          :minFractionDigits="2"
          :maxFractionDigits="2"
          :model-value="inputValue"
          v-bind="{ ...restProps, ...inputAttributes }"
          @update:model-value="handleInputChange"
          @blur="handleBlur"
          :invalid="!!errorMessage"
          :class="{ 'p-success': !errorMessage && inputValue }"
        />
      </IconField>
    </template>
    <template v-if="type === 'textarea'">
      <label :for="name" class="mb-1 block font-bold text-sm">{{ label }}</label>
      <Textarea
        :id="name"
        class="resize-none"
        fluid
        :model-value="inputValue"
        v-bind="{ ...restProps, ...inputAttributes }"
        @update:model-value="handleInputChange"
        @blur="handleBlur"
        :invalid="!!errorMessage"
        :class="{ 'p-success': !errorMessage && inputValue }"
      />
    </template>
    <template v-if="type === 'password'">
      <IconField>
        <label :for="name" class="mb-1 block font-bold text-sm">{{ label }}</label>
        <Password
          :id="name"
          fluid
          :feedback="false"
          toggle-mask
          :model-value="inputValue"
          :pt="{ maskIcon: { class: 'cursor-pointer' }, unmaskIcon: { class: 'cursor-pointer' } }"
          v-bind="{ ...restProps, ...inputAttributes }"
          @update:model-value="handleInputChange"
          @blur="handleBlur"
          :invalid="!!errorMessage"
          :input-class="{ 'p-success': !errorMessage && inputValue }"
          :class="{ 'p-success': !errorMessage && inputValue }"
        />
      </IconField>
    </template>
    <template v-if="type === 'date'">
      <label :for="name" class="mb-1 block font-bold text-sm">{{ label }}</label>
      <DatePicker
        showButtonBar
        :id="name"
        fluid
        :feedback="false"
        toggle-mask
        :model-value="inputValue"
        v-bind="{ ...restProps, ...inputAttributes }"
        @update:model-value="handleInputChange"
        :inputClass="{ 'p-success': !errorMessage && inputValue }"
      />
    </template>
    <template v-if="type === 'selector'">
      <v-select
        :options="['Canada', 'United States']"
        v-model="inputValue"
        @input="(e: any) => handleChange(e.target.value)"
        class="customized-selector"
        @search:focus="isFocus = true"
        @search:blur="isFocus = false"
        :class="{
          'p-success': !errorMessage && inputValue,
          'p-invalid': errorMessage,
          'p-focus': isFocus,
        }"
        v-bind="{ ...restProps, ...inputAttributes }"
      ></v-select>
    </template>
    <template v-if="type === 'sort'">
      <div class="flex items-end">
        <button
          type="button"
          @click="handleSort(inputValue)"
          class="flex w-full p-2 hover:bg-gray-400 hover:text-white rounded"
        >
          <div :for="name" class="grow leading-none text-left text-sm">{{ label }}</div>
          <template v-if="inputValue === 'desc'">
            <Icon icon="fa-solid:sort-alpha-up" />
          </template>
          <template v-if="inputValue === 'asc'">
            <Icon icon="fa-solid:sort-alpha-down" />
          </template>
          <template v-if="inputValue === ''">
            <Icon icon="fa-solid:minus" />
          </template>
        </button>
      </div>
    </template>
    <div class="error-message text-sm font-400 text-[var(--default-failed)]">
      {{ errorMessage }}
    </div>
  </div>
</template>

<style>
::placeholder {
  color: #334155 !important;
  font-size: 0.9rem;
}

.p-invalid {
  border-color: var(--default-failed) !important;
}

.p-success {
  border-color: var(--default-success) !important;
}

.customized-selector .vs__dropdown-toggle {
  height: 100%;
  border: 1px solid var(--p-inputtext-border-color);
  box-shadow: var(--p-inputtext-shadow);
  transition:
    background var(--p-textarea-transition-duration),
    color var(--p-textarea-transition-duration),
    border-color var(--p-textarea-transition-duration),
    outline-color var(--p-textarea-transition-duration),
    box-shadow var(--p-textarea-transition-duration);
}

.customized-selector .vs__dropdown-toggle:hover {
  border-color: var(--p-inputtext-hover-border-color);
}

.customized-selector.p-focus .vs__dropdown-toggle {
  border-color: var(--p-inputtext-focus-border-color);
}

.customized-selector.p-invalid .vs__dropdown-toggle {
  border-color: var(--default-failed) !important;
}

.customized-selector.p-success .vs__dropdown-toggle {
  border-color: var(--default-success) !important;
}

.customized-selector .vs__dropdown-menu {
  margin-top: 5px;
  font-size: 0.9rem;
}

:root,
:host {
  --vs-dropdown-option--active-bg: var(--default-blue);
}
</style>
