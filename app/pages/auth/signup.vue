<script setup lang="ts">
import DynamicForm from "@/components/form/DynamicForm.vue";
import message from "@/constants/message.constant";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { signUpSchema } from "@/schemas/auth.schema";
import type { DynamicField } from "@/types/field";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import NoPermissionAllowed from "~/components/NoPermissionAllowed.vue";
import { apiPath } from "~/constants/api.constant";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";

const { addToast } = useToast();

const { $shopFetch, $bpFetch } = useNuxtApp();

const preAuthStore = usePreAuthStore();
const preAuth = storeToRefs(preAuthStore);
const featureStore = useFeatureStore();
const signUpFormRef = ref();

const isRegistering = ref(false);

const usernameSignupField = useRefRef<DynamicField>({
  name: "username",
  type: "string",
  label: "Username",
  value: "",
  suffixIcon: "fa-solid:user",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40px]",
  },
});

const emailSignupField = useRefRef<DynamicField>({
  name: "email",
  type: "string",
  label: "Email",
  value: "",
  suffixIcon: "mdi:email",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Email",
    class: "h-[40px]",
  },
});

const passwordSignupField = useRefRef<DynamicField>({
  name: "password",
  type: "password",
  label: "Password",
  value: "",
  inputAttributes: {
    placeholder: "Password",
    class: "h-[40px]",
  },
});

const rePasswordSignupField = useRefRef<DynamicField>({
  name: "re-password",
  type: "password",
  label: "Reenter password",
  value: "",
  inputAttributes: {
    placeholder: "Reenter password",
    class: "h-[40px]",
  },
});

function resetFields() {
  usernameSignupField.reset();
  emailSignupField.reset();
  passwordSignupField.reset();
  passwordSignupField.reset();
}

function handleSignUpChange(e: any) {
  if (e.isNull === undefined) {
    usernameSignupField.update("value", e.value, e.name);
    emailSignupField.update("value", e.value, e.name);
    passwordSignupField.update("value", e.value, e.name);
    rePasswordSignupField.update("value", e.value, e.name);
  }
}

async function handleSignUpSubmit(e: any) {
  isRegistering.value = true;
  try {
    const resLogin = await $shopFetch<Response<any>>(apiPath.auth.register, {
      ignoreResponseError: true,
      method: "post",
      credentials: "include",
      body: {
        username: e.username,
        email: e.email,
        password: e.password,
      },
    });

    if (!resLogin.errors) {
      addToast(message.registered, "success");
      signUpFormRef.value.resetForm();
    } else {
      addToast(JSON.stringify(resLogin.errors), "error");
    }
  } catch (error) {
    throw error;
  } finally {
    isRegistering.value = false;
  }
}
const isRoleAllowed = computed(() => true);
</script>

<template>
  <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
  <div class="sign-up w-full h-full">
    <div class="sign-up-wrapper flex items-center justify-center w-full h-full overflow-auto p-2">
      <div class="sign-up-paper px-5 py-6 rounded m-auto w-[450px]">
        <div class="header">
          <span class="text-xs font-light">Sign up !</span>
        </div>
        <div class="body mt-2">
          <DynamicForm
            ref="signUpFormRef"
            :schema="signUpSchema"
            @input-change="handleSignUpChange"
            @submit="handleSignUpSubmit"
            :fieldList="[
              usernameSignupField.value.value,
              emailSignupField.value.value,
              passwordSignupField.value.value,
              rePasswordSignupField.value.value,
            ]"
            :dynamicFormLayoutAttrs="{ class: `grid grid-cols-1 gap-2 md-grid-cols-2 md:gap-x-2` }"
          >
            <template #under-form>
              <div class="mt-1">
                <span class="text-xs"
                  >Already have an account?
                  <span class="font-bold underline ml-1"><a href="/sign-in">Sign in</a></span></span
                >
              </div>
            </template>
            <template #btn-submit>
              <Button label="Submit" type="submit" class="mt-3 w-full">
                <template v-if="isRegistering">
                  <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
                </template>
                <template v-else>Sign up</template>
              </Button>
            </template>
          </DynamicForm>
        </div>
        <div class="footer"></div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.sign-up-paper {
  box-shadow:
    rgb(255, 255, 255) 0px 0px 0px 0px,
    rgba(0, 0, 0, 0.05) 0px 0px 0px 1px,
    rgba(0, 0, 0, 0.1) 0px 10px 15px -3px,
    rgba(0, 0, 0, 0.1) 0px 4px 6px -4px;
}
</style>
