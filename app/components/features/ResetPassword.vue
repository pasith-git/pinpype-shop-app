<script setup lang="ts">
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import Button from "primevue/button";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";
import type { DynamicField } from "~/types/field";
import DynamicForm from "../form/DynamicForm.vue";
import { resetPasswordUserSchema } from "~/schemas/user.schema";
import message from "~/constants/message.constant";
import Spinner01 from "../loaders/Spinner01.vue";

const { addToast } = useToast();
const emits = defineEmits(["hide"]);
const { $ppFetch } = useNuxtApp();
const resetPasswordLoading = ref(false);

const {
  value: passwordField,
  reset: resetPasswordField,
  update: updatePasswordField,
} = useRefRef<DynamicField>({
  name: "password",
  type: "password",
  label: "ລະຫັດຜ່ານ",
  value: "",
  disableErrorMessage: true,
  inputAttributes: {
    placeholder: "ລະຫັດຜ່ານ",
    class: "h-[40px]",
  },
});

const {
  value: rePasswordField,
  reset: resetRePasswordField,
  update: updateRePasswordField,
} = useRefRef<DynamicField>({
  name: "re-password",
  type: "password",
  label: "ລະຫັດຜ່ານຄືນ",
  value: "",
  inputAttributes: {
    placeholder: "ລະຫັດຜ່ານຄືນ",
    class: "h-[40px]",
  },
});

function handleResetPasswordChange(e: any) {
  if (e.isNull === undefined) {
    updatePasswordField("value", e.value, e.name);
    updateRePasswordField("value", e.value, e.name);
  } else {
  }
}

async function handleResetPassword(e: any) {
  const res = await $fetch<Response<any>>(apiBaseUrl + apiPath.auth.resetPassword, {
    ignoreResponseError: true,
    method: "post",
    credentials: "include",
    body: {
      password: e.password,
    },
    onRequest() {
      resetPasswordLoading.value = true;
    },
  });
  if (!res.errors) {
    addToast(res.message || "success", "success");
    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  } else {
    addToast(JSON.stringify(res.errors), "error");
    updatePasswordField("errorMessage", "error");
    updatePasswordField("disableErrorMessage", true);
    updateRePasswordField("errorMessage", "error");
    updateRePasswordField("disableErrorMessage", true);

    resetPasswordLoading.value = false;
  }
}
</script>
<template>
  <div class="reset-password w-full h-full flex items-center justify-center">
    <div class="reset-password-layout flex flex-col justify-center items-center h-full pb-10">
      <span class="font-bold text-[2rem] text-center">ຕ້ອງໄດ້ລີເຊັດລະຫັດຜ່ານ 1 ເທື່ອ!</span>
      <div class="reset-password-form p-4 pt-0 w-[400px]">
        <DynamicForm
          :schema="resetPasswordUserSchema"
          @input-change="handleResetPasswordChange"
          @submit="handleResetPassword"
          :fieldList="[passwordField, rePasswordField]"
          :dynamicFormLayoutAttrs="{ class: `grid grid-cols-1 gap-2 md-grid-cols-1 md:gap-x-2` }"
        >
          <template #btn-submit>
            <div class="password-rules flex flex-col mt-2 text-sm">
              <div
                class="flex items-center"
                v-for="(passwordRule, index) in passwordRules"
                :key="index"
                :class="{
                  'text-[var(--default-success)]': passwordRule.rule.test(passwordField.value),
                  'text-[var(--default-failed)]': !passwordRule.rule.test(passwordField.value),
                }"
              >
                <Icon icon="ph:dot-outline" /><span>{{ passwordRule.message }}</span>
              </div>
            </div>
            <Button label="Submit" type="submit" class="mt-3 w-full flex h-[40px]">
              <template v-if="resetPasswordLoading">
                <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
              </template>
              <template v-else>ຢືນຢັນ</template>
            </Button>
          </template>
        </DynamicForm>
      </div>
    </div>
  </div>
</template>
<style>
.user-block {
  color: #d11919;
  width: 2.5em;
  height: 2.5em;
}
</style>
