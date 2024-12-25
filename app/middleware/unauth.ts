import { useAuthStore } from "~/store/auth";
import { usePreAuthStore } from "~/store/preAuth";

export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
  const preAuthStore = usePreAuthStore();
  if (import.meta.client) {
    authStore
      .fetchUnAuth({
        onResponse() {
          window.location.replace("/");
        },
        onResponseError() {
          preAuthStore.loading = false;
        },
      })
      .then();
  }
});
