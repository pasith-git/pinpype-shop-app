<script setup lang="ts">
import DynamicForm from "@/components/form/DynamicForm.vue";
import Spinner01 from "@/components/loaders/Spinner01.vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import message from "@/constants/message.constant";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { signInSchema } from "@/schemas/auth.schema";
import type { DynamicField } from "@/types/field";

const { addToast } = useToast();

const usernameSignInField = ref<DynamicField>({
  name: "username",
  type: "string",
  label: "Username",
  value: "",
  suffixIcon: "fa-solid:user",
  inputAttributes: {
    placeholder: "Username",
    class: "h-[40px]",
  },
});

const passwordSignInField = ref<DynamicField>({
  name: "password",
  type: "password",
  label: "Password",
  value: "",
  inputAttributes: {
    placeholder: "Password",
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
  const resLogin = await $fetch<Response<any>>(apiBaseUrl + apiPath.auth.login, {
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
    addToast(message.loggedIn + "...", "success");
    setTimeout(() => {
      window.location.href = "/management/loans";
      signInLoading.value = false;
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
            <div class="bcel-logo flex">
              <img
                src="http://10.0.2.187:8080/assets/dist/img/logobcel.png"
                class="h-[40px] w-[40px]"
              />
            </div>
            <div class="title text-[2rem] font-500 ml-2">BCEL Bill Payment</div>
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
              <div class="mt-1">
                <span class="text-xs"
                  ><span class="font-bold">Your BCEL HRM account.</span>
                  <!-- <span class="font-bold underline ml-1"><a href="/sign-up">Sign up</a></span> --></span
                >
              </div>
            </template>
            <template #btn-submit>
              <Button label="Submit" type="submit" class="mt-3 w-full flex">
                <template v-if="signInLoading">
                  <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
                </template>
                <template v-else>Sign in</template>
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
.sign-in-paper {
  box-shadow:
    rgb(255, 255, 255) 0px 0px 0px 0px,
    rgba(0, 0, 0, 0.05) 0px 0px 0px 1px,
    rgba(0, 0, 0, 0.1) 0px 10px 15px -3px,
    rgba(0, 0, 0, 0.1) 0px 4px 6px -4px;
}
</style>
