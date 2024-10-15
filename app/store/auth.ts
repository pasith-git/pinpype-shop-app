import { defineStore } from "pinia";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import type User from "@/interfaces/models/user.model";

export const useAuthStore = defineStore("auth", () => {
  const { $ppFetch } = useNuxtApp();

  const loading = ref(false);
  const isAuthenticated = ref<undefined | boolean>(undefined);
  const activeUser = ref<User | undefined>(undefined);

  async function fetchAuth() {
    loading.value = true;
    try {
      const resAuth = $ppFetch<Response<User>>(apiPath.auth.checkpoint, {
        credentials: "include",
      });
      const result = await resAuth;
      if (!result.errors) {
        isAuthenticated.value = true;
        activeUser.value = result.data;
      } else {
        isAuthenticated.value = false;
      }
    } catch (e) {
      isAuthenticated.value = false;
    } finally {
      loading.value = false;
    }
  }

  return { loading, isAuthenticated, activeUser, fetchAuth };
});
