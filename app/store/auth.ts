import { defineStore } from "pinia";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import type User from "@/interfaces/models/user.model";
import { usePreAuthStore } from "./preAuth";

export const useAuthStore = defineStore("auth", () => {
  const { $ppFetch } = useNuxtApp();
  const preAuthStore = usePreAuthStore();
  const loading = ref(false);
  const isAuthenticated = ref<undefined | boolean>(undefined);
  const activeUser = ref<User | undefined>(undefined);

  async function fetchAuth(options: any) {
    if (!preAuthStore.checkpointIsCalled) {
      loading.value = true;
      const resAuth = $ppFetch<Response<User>>(apiPath.auth.checkpoint, {
        credentials: "include",
        onExpired() {
          isAuthenticated.value = false;
          options.onExpired?.();
        },
        onRequestError() {
          isAuthenticated.value = false;
          options.onRequestError?.();
        },
        onRefresh() {
          isAuthenticated.value = true;
        },
        onSuccess() {
          isAuthenticated.value = true;
        },
        onResponse() {
          preAuthStore.checkpointIsCalled = true;
        },
      });

      return resAuth.finally(() => {
        loading.value = false;
      });
    }
  }

  return { loading, isAuthenticated, activeUser, fetchAuth };
});
