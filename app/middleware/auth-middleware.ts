import { useAuthStore } from "~/store/auth";

export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore();
  await authStore.fetchAuth();
  if (!authStore.loading && authStore.isAuthenticated === false) {
    return navigateTo("/login");
  }
});
