import { useAuthStore } from "@/store/auth";

export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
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
