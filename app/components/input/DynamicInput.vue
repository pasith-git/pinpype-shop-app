<script setup lang="ts">
import type { DynamicField } from "@/types/field";
import { Icon } from "@iconify/vue";
import { createPopper } from "@popperjs/core";
import DatePicker from "primevue/datepicker";
import Editor from "primevue/editor";
import IconField from "primevue/iconfield";
import InputIcon from "primevue/inputicon";
import InputNumber from "primevue/inputnumber";
import InputText from "primevue/inputtext";
import Password from "primevue/password";
import Textarea from "primevue/textarea";
import { useField } from "vee-validate";
import { ref, toRef } from "vue";
import { getFileName } from "~/utils/file";
import CheckBoxRemoval from "../checkbox/CheckBoxRemoval.vue";
import FileInput from "./FileInput.vue";
import ImageInput from "./ImageInput.vue";
import EditOrderInput from "./EditOrderInput.vue";
import WalletInput from "./WalletInput.vue";
import Select from "primevue/select";

const emit = defineEmits(["inputChange", "onInput", "onSearch"]);

const allProps = defineProps<Omit<DynamicField, "fieldControllerAttributes">>();

const disabled = toRef(allProps, "disabled");

const { rule, value, defaultValue, suffixIcon, ...restProps } = allProps;

const inputAttributes = computed<any>(() => {
  return {
    ...allProps.inputAttributes,
    label: allProps.inputAttributes?.label || "label",
  };
});

const name = toRef(restProps, "name");

const propValue = toRef(allProps, "value");

const options = toRef(allProps, "options");

const {
  value: inputValue,
  errorMessage: fieldErrorMessage,
  resetField,
  handleBlur,
  meta,
  setValue,
  setErrors,
} = useField(name, rule, {
  initialValue: propValue.value,
});

watch(propValue, (newValue) => {
  inputValue.value = newValue;
  if (!newValue) {
    fieldErrorMessage.value = "";
  }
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

function handleInputChange(e: any) {
  inputValue.value = e;
  emit("inputChange", { name: name.value, value: e });
}

function handleSetNullChange(e: any) {
  emit("inputChange", { name: name.value, isNull: e });
}

function handleOnInput(e: any) {
  emit("onInput", { name: name.value, value: e });
}

function handleOnSearch(e: any) {
  emit("onSearch", { name: name.value, value: e });
}

const dynamicOptions = computed(() =>
  inputAttributes.value?.multiple
    ? options.value?.filter((option) => {
        const label = inputAttributes.value?.label || "label";
        const value = inputValue.value;
        return value ? !value.some((value: any) => value[label] === option[label]) : true;
      })
    : options.value?.filter((option) => {
        const label = inputAttributes.value?.label || "label";
        const value = inputValue.value;
        return value ? value[label] !== option[label] : true;
      }),
);

function withPopper(dropdownList: any, component: any, { width }: any) {
  dropdownList.style.width = width;
  const popper = createPopper(component.$refs.toggle, dropdownList, {
    placement: "bottom",
    modifiers: [
      {
        name: "offset",
        options: {
          offset: [0, -1],
        },
      },
      {
        name: "toggleClass",
        enabled: true,
        phase: "write",
        fn({ state }: any) {
          component.$el.classList.toggle("drop-up", state.placement === "top");
        },
      },
    ],
  });
  return () => popper.destroy();
}

const errorMessage = computed(() => !!fieldErrorMessage.value || allProps.errorMessage);
</script>

<template>
  <div
    class="field flex flex-col h-full w-full"
    :class="{ [name]: true }"
    v-if="!allProps.invisible"
  >
    <template v-if="!disableLabel">
      <label
        :for="name"
        class="mb-1 block font-bold text-sm min-h-[20px]"
        v-if="type !== 'sort'"
        :style="{
          ...(isNull && {
            pointerEvents: 'none',
          }),
        }"
        >{{ type !== "checkbox" ? label : "" }}</label
      >
    </template>
    <div class="field-wrapper flex" v-bind="fieldWrapperAttributes">
      <div
        class="field-input w-full"
        v-bind="inputWrapperAttributes"
        :style="{
          ...(isNull && {
            pointerEvents: 'none',
            opacity: 0.4,
          }),
          ...(disabled && {
            cursor: 'not-allowed !important',
          }),
        }"
      >
        <template v-if="type === 'string'">
          <IconField>
            <InputText
              v-bind="{ ...restProps, ...inputAttributes }"
              :id="name"
              fluid
              :placeholder="inputAttributes.placeholder"
              :model-value="inputValue"
              @update:model-value="handleInputChange"
              @blur="handleBlur"
              :invalid="!!errorMessage"
              :class="{ 'p-success': !errorMessage && inputValue, 'cursor-not-allowed': disabled }"
            />
            <InputIcon v-if="suffixIcon">
              <Icon :icon="suffixIcon" />
            </InputIcon>
          </IconField>
        </template>
        <template v-if="type === 'number'">
          <IconField>
            <InputNumber
              v-bind="{ ...restProps, ...inputAttributes }"
              :id="name"
              fluid
              :placeholder="inputAttributes.placeholder"
              :format="true"
              :minFractionDigits="
                typeof inputAttributes.minFractionDigits !== 'undefined'
                  ? inputAttributes.minFractionDigits
                  : 2
              "
              :maxFractionDigits="
                typeof inputAttributes.maxFractionDigits !== 'undefined'
                  ? inputAttributes.maxFractionDigits
                  : 2
              "
              :model-value="inputValue"
              @update:model-value="handleInputChange"
              @input="({ value }) => handleInputChange(value)"
              @blur="(e: any) => handleBlur(e, true)"
              :invalid="!!errorMessage"
              :inputClass="{
                'p-success': !errorMessage && inputValue,
                'cursor-not-allowed': disabled,
              }"
              :class="{ 'p-success': !errorMessage && inputValue }"
            />
          </IconField>
        </template>
        <template v-if="type === 'editor'">
          <Editor
            v-bind="{ ...restProps, ...inputAttributes }"
            :id="name"
            fluid
            :placeholder="inputAttributes.placeholder"
            :model-value="inputValue"
            @update:model-value="handleInputChange"
            @blur="handleBlur"
            :invalid="!!errorMessage"
            :class="{ 'p-success': !errorMessage && inputValue, 'cursor-not-allowed': disabled }"
          >
            <template v-slot:toolbar>
              <span class="ql-formats">
                <select class="ql-header"></select>
                <button v-tooltip.bottom="'Bold'" class="ql-bold"></button>
                <button v-tooltip.bottom="'Italic'" class="ql-italic"></button>
                <button v-tooltip.bottom="'Underline'" class="ql-underline"></button>
                <button v-tooltip.bottom="'Strike'" class="ql-strike"></button>
                <select class="ql-color"></select>
                <select class="ql-background"></select>
                <button class="ql-list" value="ordered"></button>
                <button class="ql-list" value="bullet"></button>
                <button class="ql-indent" value="-1"></button>
                <button class="ql-indent" value="+1"></button>
                <button class="ql-direction" value="rtl"></button>
                <select class="ql-align"></select>
                <button class="ql-link"></button>
                <button class="ql-clean"></button>
              </span>
            </template>
          </Editor>
        </template>
        <template v-if="type === 'textarea'">
          <Textarea
            v-bind="{ ...restProps, ...inputAttributes }"
            :id="name"
            class="resize-none"
            fluid
            :placeholder="inputAttributes.placeholder"
            :model-value="inputValue"
            @update:model-value="handleInputChange"
            @blur="handleBlur"
            :invalid="!!errorMessage"
            :class="{ 'p-success': !errorMessage && inputValue, 'cursor-not-allowed': disabled }"
          />
        </template>
        <template v-if="type === 'image'">
          <div class="flex flex-col">
            <ImageInput
              v-on:on-select="handleInputChange"
              :default-src="defaultValue"
              :disabled="isNull"
            />
          </div>
        </template>
        <template v-if="type === 'password'">
          <IconField>
            <Password
              v-bind="{ ...restProps, ...inputAttributes }"
              :id="name"
              fluid
              :feedback="false"
              toggle-mask
              :model-value="inputValue"
              :pt="{
                maskIcon: { class: 'cursor-pointer' },
                unmaskIcon: { class: 'cursor-pointer' },
              }"
              @update:model-value="handleInputChange"
              @blur="handleBlur"
              :invalid="!!errorMessage"
              :input-class="{ 'p-success': !errorMessage && inputValue }"
              :class="{ 'p-success': !errorMessage && inputValue }"
              :inputProps="{ autocomplete: 'off' }"
            />
          </IconField>
        </template>
        <template v-if="type === 'checkbox'">
          <div class="flex items-center">
            <Checkbox
              v-bind="{ ...restProps, ...inputAttributes }"
              :input-id="label"
              :model-value="inputValue"
              @update:model-value="handleInputChange"
              binary
              variant="filled"
              :invalid="!!errorMessage"
              :class="{
                'p-success': !errorMessage && inputValue,
                'items-center': true,
                'cursor-not-allowed': disabled,
              }"
            />
            <label :for="name" class="ml-2 font-bold text-sm">{{ label }}</label>
          </div>
        </template>
        <template v-if="type === 'radio'">
          <div class="flex items-center gap-4">
            <div
              v-for="option in options"
              :key="option[inputAttributes?.label || 'id']"
              class="flex items-center gap-1"
            >
              <RadioButton
                :invalid="!!errorMessage"
                :model-value="inputValue"
                @update:model-value="handleInputChange"
                :inputId="option[inputAttributes?.label || 'id']"
                :name="name"
                :value="option[inputAttributes?.key || 'id']"
                :class="{
                  'p-success': !errorMessage && inputValue,
                  'items-center': true,
                  'cursor-not-allowed': disabled,
                }"
              />
              <label :for="option[inputAttributes?.label || 'id']" class="text-sm">{{
                option[inputAttributes?.label || "label"]
              }}</label>
            </div>
          </div>
        </template>
        <template v-if="type === 'date'">
          <DatePicker
            append-to="self"
            v-bind="{ ...restProps, ...inputAttributes }"
            showButtonBar
            :id="name"
            fluid
            :placeholder="inputAttributes.placeholder || ''"
            :feedback="false"
            toggle-mask
            :model-value="inputValue"
            @update:model-value="handleInputChange"
            :inputClass="{
              'p-success': !errorMessage && inputValue,
              'p-invalid': errorMessage,
              'cursor-not-allowed': disabled,
            }"
          />
        </template>
        <template v-if="type === 'selector'">
          <v-select
            v-bind="{ ...restProps, ...inputAttributes }"
            :append-to-body="true"
            :deselectFromDropdown="true"
            :model-value="inputValue"
            :filterable="true"
            @search="handleOnSearch"
            @input="handleOnInput"
            @update:model-value="handleInputChange"
            class="customized-selector"
            @search:focus="isFocus = true"
            @search:blur="isFocus = false"
            :placeholder="inputAttributes.placeholder"
            :class="{
              'p-success': !errorMessage && inputValue,
              'p-invalid': errorMessage,
              'p-focus': isFocus,
              disabled: disabled,
            }"
            :disabled="false"
            :options="dynamicOptions"
            :no-drop="disabled"
            :searchable="!disabled"
            :calculate-position="withPopper"
          >
            <template #open-indicator="{ attributes }">
              <span v-bind="attributes" class="flex">
                <Icon icon="fa-solid:angle-down" />
              </span>
            </template>
            <template #selected-option-container="{ option, deselect, multiple, disabled }">
              <div class="vs__selected flex items-center !bg-transparent">
                <span>{{ option[inputAttributes?.label || "label"] }}</span>
                <button
                  v-if="multiple"
                  type="button"
                  class="flex p-1 text-[var(--default-failed)] text-xs z-10"
                  @click="deselect(option)"
                >
                  <Icon icon="fa-solid:times" />
                </button>
              </div>
            </template>
          </v-select>
        </template>
        <template v-if="type === 'file'">
          <div>
            <FileInput
              :error-message="errorMessage"
              :input-value="inputValue"
              v-on:on-select="handleInputChange"
              :file-path="defaultValue"
              :original-file-name="getFileName(defaultValue)"
              :data="additionValue"
              :disable-input="disabled ? true : false"
              :file-label="fileLabel"
            />
          </div>
        </template>
        <template v-if="type === 'file2'">
          <div
            class="file2 border border-solid border-[#cbd5e1] rounded-[4px] h-full"
            :class="{
              'p-success': !errorMessage && inputValue,
              'p-invalid': errorMessage,
              'p-focus': isFocus,
              disabled: disabled,
            }"
          >
            <FileInput
              :input-type="'file2'"
              :input-value="inputValue"
              :error-message="errorMessage"
              v-on:on-select="handleInputChange"
              :file-path="defaultValue"
              :original-file-name="getFileName(defaultValue)"
              :data="additionValue"
              :disable-input="disabled ? true : false"
              :file-label="fileLabel"
            />
          </div>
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
        <template v-if="type === 'edit-order'">
          <div
            class="flex items-end border border-solid border-white p-2 rounded"
            :class="{
              'p-invalid': errorMessage,
            }"
          >
            <EditOrderInput
              v-model:active-order-details="inputValue"
              @update:active-order-details="handleInputChange"
            />
          </div>
        </template>
        <template v-if="type === 'pick-wallet'">
          <div
            class="flex items-end border border-solid border-white p-2 rounded"
            :class="{
              'p-invalid': errorMessage,
            }"
          >
            <WalletInput
              v-model:active-wallet="inputValue"
              @update:active-wallet="handleInputChange"
            />
          </div>
        </template>
      </div>
      <div class="set-null ml-2 flex items-center" v-if="canBeNull">
        <CheckBoxRemoval @on-change="handleSetNullChange" />
      </div>
    </div>

    <div
      class="error-message text-sm font-400 text-[var(--default-failed)] mt-1"
      v-if="!disableErrorMessage && (fieldErrorMessage || allProps.errorMessage)"
    >
      {{ fieldErrorMessage || allProps.errorMessage }}
    </div>
  </div>
</template>

<style>
.p-datepicker-panel {
  z-index: 40000 !important;
}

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

.customized-selector {
  background-color: white;
}

.customized-selector.disabled {
  pointer-events: none;
}

.customized-selector .vs__search {
  margin: 0;
}

.customized-selector .vs__actions {
  padding-top: 0;
  cursor: pointer;
}

.customized-selector .vs__actions .vs__clear svg {
  width: unset;
  height: unset;
}

.customized-selector .vs__clear {
  display: flex;
  padding: 10px;
  margin-right: 0;
}

.customized-selector .vs__selected-options {
  padding: 4px;
  display: flex;
  overflow: auto;
  gap: 3px;
}

.customized-selector .vs__selected {
  margin: 0;
  min-height: 30px;
}

.customized-selector.disabled .vs__selected {
  color: #64748b;
}

.customized-selector .vs__selected svg {
  width: unset;
  height: unset;
}

.customized-selector .vs__dropdown-toggle {
  padding: 0;
  height: 100%;
  border: 1px solid #cbd5e1;
  box-shadow:
    0 0 #0000,
    0 0 #0000,
    0 1px 2px 0 rgba(18, 18, 23, 0.05);
  transition: all 0.2s;
}

.customized-selector.disabled .vs__dropdown-toggle {
  background-color: #e2e8f0;
}

.customized-selector .vs__dropdown-toggle:hover {
  border-color: #2864f6;
}

.customized-selector.p-focus .vs__dropdown-toggle {
  border-color: #2864f6;
}

.customized-selector.p-invalid .vs__dropdown-toggle {
  border-color: var(--default-failed) !important;
}

.customized-selector.p-success .vs__dropdown-toggle {
  border-color: var(--default-success) !important;
}

.customized-selector {
  font-size: 0.9rem;
}

.vs__dropdown-menu {
  z-index: 99999 !important;
}

.file2 {
  box-shadow:
    0 0 #0000,
    0 0 #0000,
    0 1px 2px 0 rgba(18, 18, 23, 0.05);
  transition: all 0.2s;
}

.file2:hover {
  border-color: #2864f6;
}

.file2.p-invalid {
  border-color: var(--default-failed) !important;
}

.file2.p-success {
  border-color: var(--default-success) !important;
}

:root,
:host {
  --vs-dropdown-option--active-bg: var(--default-blue);
}
</style>
