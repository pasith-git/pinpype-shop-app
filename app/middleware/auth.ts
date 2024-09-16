import { useAuthStore } from "~/store/auth";

export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore();
  authStore.loading = true;
  await authStore.fetchAuth();
  authStore.loading = false;
});
