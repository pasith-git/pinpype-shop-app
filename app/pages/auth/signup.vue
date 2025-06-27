<script setup lang="ts">
import DynamicForm from "@/components/form/DynamicForm.vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import message from "@/constants/message.constant";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { signUpSchema } from "@/schemas/auth.schema";
import type { DynamicField } from "@/types/field";
import NoPermissionAllowed from "~/components/NoPermissionAllowed.vue";
import { RoleSystem } from "~/interfaces/models/role.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";

const { addToast } = useToast();

const preAuthStore = usePreAuthStore();
const preAuth = storeToRefs(preAuthStore);
const featureStore = useFeatureStore();

const usernameSignupField = ref<DynamicField>({
  name: "username",
  type: "string",
  label: "ຊື່ຜູ້ໃຊ້",
  value: "",
  suffixIcon: "fa-solid:user",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ຊື່ຜູ້ໃຊ້",
    class: "h-[40px]",
  },
});

const emailSignupField = ref<DynamicField>({
  name: "email",
  type: "string",
  label: "ອີເມວ",
  value: "",
  suffixIcon: "mdi:email",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ອີເມວ",
    class: "h-[40px]",
  },
});

const passwordSignupField = ref<DynamicField>({
  name: "password",
  type: "password",
  label: "ລະຫັດຜ່ານ",
  value: "",
  inputAttributes: {
    placeholder: "ລະຫັດຜ່ານ",
    class: "h-[40px]",
  },
});

const rePasswordSignupField = ref<DynamicField>({
  name: "re-password",
  type: "password",
  label: "ລະຫັດຜ່ານອີກຄັ້ງ",
  value: "",
  inputAttributes: {
    placeholder: "ລະຫັດຜ່ານອີກຄັ້ງ",
    class: "h-[40px]",
  },
});

function handleSignUpChange(e: any) {
  switch (e.name) {
    case "username":
      {
        usernameSignupField.value.value = e.value;
      }
      break;
    case "password":
      {
        passwordSignupField.value.value = e.value;
      }
      break;
  }
}

async function handleSignUpSubmit(e: any) {
  const resLogin = await $fetch<Response<any>>(apiPath.auth.register, {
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
  } else {
    addToast(JSON.stringify(resLogin.errors), "error");
  }
}
const isRoleAllowed = computed(() =>
  hasAtLeastOnePermissionOrRole(
    [RoleSystem.SUPERADMIN],
    preAuth.activeUser.value?.role_names || [],
  ),
);
</script>

<template>
  <NoPermissionAllowed v-if="!isRoleAllowed && !featureStore.globalLoading" />
  <div class="sign-up w-full h-full">
    <div class="sign-up-wrapper flex items-center justify-center w-full h-full overflow-auto p-2">
      <div class="sign-up-paper px-5 py-6 rounded m-auto w-[400px]">
        <div class="header">
          <div class="title text-[2rem] font-500">BCEL Bill Payment</div>
          <span class="text-xs font-light">Sign up !</span>
        </div>
        <div class="body mt-2">
          <DynamicForm
            :schema="signUpSchema"
            @input-change="handleSignUpChange"
            @submit="handleSignUpSubmit"
            :fieldList="[
              usernameSignupField,
              emailSignupField,
              passwordSignupField,
              rePasswordSignupField,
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
              <Button label="Submit" type="submit" class="mt-3 w-full">Sign up</Button>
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
