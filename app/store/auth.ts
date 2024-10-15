import { defineStore } from "pinia";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import type User from "@/interfaces/models/user.model";

export const useAuthStore = defineStore("auth", () => {
  const { $ppFetch } = useNuxtApp();
  const loading = ref(false);
  const isAuthenticated = ref<undefined | boolean>(undefined);
  const activeUser = ref<User | undefined>(undefined);

  async function fetchAuth(options: any) {
    loading.value = true;
    const resAuth = $ppFetch<Response<User>>(apiPath.auth.checkpoint, {
      credentials: "include",
      onError() {
        isAuthenticated.value = false;
        options.onError?.();
      },
      onRefresh() {
        isAuthenticated.value = true;
      },
      onSuccess() {
        isAuthenticated.value = true;
      },
    });

    return resAuth.finally(() => {
      loading.value = false;
    });
  }

  return { loading, isAuthenticated, activeUser, fetchAuth };
});
