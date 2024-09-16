import { useAuthStore } from "~/store/auth";

<<<<<<< HEAD
export default defineNuxtRouteMiddleware(async () => {
  const authStore = useAuthStore();
  authStore.loading = true;
  await authStore.fetchAuth();
  authStore.loading = false;
=======
export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
  authStore
    .fetchAuth()
    .then((_) => {
      if (!authStore.loading && !authStore.isAuthenticated) {
        navigateTo("/login");
        return;
      }
    })
    .catch((_) => {
      navigateTo("/login");
      return;
    });
>>>>>>> d1a32043cf5031c557e4521582cd168307d1b1b2
});
