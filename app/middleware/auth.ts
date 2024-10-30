import { useAuthStore } from "@/store/auth";
import { usePreAuthStore } from "~/store/preAuth";

export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
  const preAuthStore = usePreAuthStore();

  if (import.meta.client) {
    authStore
      .fetchAuth({
        onRequestError() {
          navigateTo("/sign-in", { replace: true });
        },
        onExpired() {
          navigateTo("/sign-in", { replace: true });
        },
      })
      .then();

    return;
  }
});
