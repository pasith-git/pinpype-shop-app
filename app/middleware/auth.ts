import { useAuthStore } from "@/store/auth";

export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
  if (!authStore.isAuthenticated) {
    authStore.fetchAuth().then();
  }
});
