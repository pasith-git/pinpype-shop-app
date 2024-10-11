import { useAuthStore } from "~/app/store/auth";

export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
  authStore.fetchAuth().then((_) => {
    if (!authStore.loading && authStore.isAuthenticated) {
      navigateTo("/management/home");
      return;
    }
  });
});
