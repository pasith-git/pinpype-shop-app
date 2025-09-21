<script setup lang="ts">
import DynamicForm from "@/components/form/DynamicForm.vue";
import Spinner01 from "@/components/loaders/Spinner01.vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import { Icon } from "@iconify/vue";
import message from "@/constants/message.constant";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { signInSchema } from "@/schemas/auth.schema";
import type { DynamicField } from "@/types/field";

const { addToast } = useToast();

const { $shopFetch, $bpFetch } = useNuxtApp();

const usernameSignInField = ref<DynamicField>({
  name: "username",
  type: "string",
  label: "username",
  value: "",
  suffixIcon: "mingcute:user-4-fill",
  inputAttributes: {
    placeholder: "username",
    class: "h-[40px]",
  },
});

const passwordSignInField = ref<DynamicField>({
  name: "password",
  type: "password",
  label: "password",
  value: "",
  inputAttributes: {
    placeholder: "password",
    class: "h-[40px]",
  },
});

function handleSignInChange(e: any) {
  switch (e.name) {
    case "username":
      {
        usernameSignInField.value.value = e.value;
      }
      break;
    case "password":
      {
        passwordSignInField.value.value = e.value;
      }
      break;
  }
}

const signInLoading = ref(false);

async function handleSignInSubmit(e: any) {
  const resLogin: Response<any> = await $shopFetch(apiPath.auth.login, {
    ignoreResponseError: true,
    method: "post",
    credentials: "include",
    body: {
      username: e.username,
      password: e.password,
    },
    onRequest() {
      signInLoading.value = true;
    },
  });
  if (!resLogin.errors) {
    usernameSignInField.value.errorMessage = undefined;
    usernameSignInField.value.disableErrorMessage = false;
    passwordSignInField.value.errorMessage = undefined;
    passwordSignInField.value.disableErrorMessage = false;
    localStorage.setItem("auth_token", resLogin.data.auth_token);
    localStorage.setItem("refresh_token", resLogin.data.refresh_token);
    addToast(message.loggedIn + "...", "success");
    setTimeout(() => {
      window.location.href = "/";
    }, 1000);
  } else {
    addToast(JSON.stringify(resLogin.errors), "error");
    usernameSignInField.value.errorMessage = "error";
    usernameSignInField.value.disableErrorMessage = true;
    passwordSignInField.value.errorMessage = "error";
    passwordSignInField.value.disableErrorMessage = true;
    signInLoading.value = false;
  }
}
</script>

<template>
  <div class="sign-in w-full h-full">
    <div class="sign-in-wrapper flex items-center justify-center w-full h-full overflow-auto p-2">
      <div class="sign-in-paper px-5 py-6 rounded m-auto w-[400px]">
        <div class="header">
          <div class="title flex items-center mb-2">
            <div class="title text-[2rem] font-500">Pinpype Shop</div>
          </div>
          <span class="text-xs font-light">Sign in !</span>
        </div>
        <div class="body mt-2">
          <DynamicForm
            :schema="signInSchema"
            @input-change="handleSignInChange"
            @submit="handleSignInSubmit"
            class="mt-0"
            :fieldList="[usernameSignInField, passwordSignInField]"
            :dynamicFormLayoutAttrs="{ class: `grid grid-cols-1 gap-1 md-grid-cols-1 md:gap-x-3` }"
          >
            <template #under-form>
              <div class="mt-2">
                <div class="text-xs mt-1 text-gray-500 flex items-center">
                  <span class="font-bold">Welcome.</span>
                </div>
              </div>
            </template>
            <template #btn-submit>
              <button
                label="Submit"
                type="submit"
                class="mt-3 w-full transition-all bg-sky-600 hover:bg-sky-700 p-2 rounded text-white"
              >
                <template v-if="signInLoading">
                  <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
                </template>
                <template v-else>Sign in</template>
              </button>
            </template>
          </DynamicForm>
          <div class="w-full mt-1 text-center">
            <a href="/sign-up" label="Sign-up" class="underline text-xs font-bold"> Sign up </a>
          </div>
        </div>
        <div class="footer"></div>
      </div>
    </div>
  </div>
</template>
<style scoped>
.sign-in-paper {
  box-shadow:
    rgb(255, 255, 255) 0px 0px 0px 0px,
    rgba(0, 0, 0, 0.05) 0px 0px 0px 1px,
    rgba(0, 0, 0, 0.1) 0px 10px 15px -3px,
    rgba(0, 0, 0, 0.1) 0px 4px 6px -4px;
}
</style>
