import { useAuthStore } from "@/store/auth";
import { usePreAuthStore } from "~/store/preAuth";
import { useToast } from "@/lib/toast/useToast";
import { apiPath } from "~/constants/api.constant";

export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
  const nuxtApp = useNuxtApp();

  if (import.meta.client) {
    authStore
      .fetchAuth({
        onRequestError() {
          navigateTo("/sign-in", { replace: true });
        },
        onFailed() {
          navigateTo("/sign-in", { replace: true });
        },
        onExpired(res) {
          const addToast = nuxtApp.$addToast as (msg: string, type: "success" | "error") => void;
          if (
            addToast &&
            res &&
            (res.errors as string).toLowerCase().includes("refresh token has expired")
          ) {
            addToast("Your session has expired", "error");
          }
          navigateTo("/sign-in", { replace: true });
        },
      })
      .then();
  }
});
