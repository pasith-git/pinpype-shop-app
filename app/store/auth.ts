import { defineStore } from "pinia";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";

export const useAuthStore = defineStore("auth", {
  state: () => ({
    loading: <boolean>false,
    isAuthenticated: <boolean | undefined>undefined,
  }),
  actions: {
    setIsAuthenticated(isAuthenticated: boolean) {
      this.isAuthenticated = isAuthenticated;
    },
    async fetchAuth() {
      this.loading = true;
      try {
        const { error } = await useFetch(apiBaseUrl + apiPath.auth.checkpoint);
        const errorData = error.value?.data.errors;
        if (
          typeof errorData === "string" &&
          errorData.toLowerCase() === "unauthorized"
        ) {
          this.isAuthenticated = true;
        } else {
          this.isAuthenticated = true;
        }
      } catch (error) {
        this.isAuthenticated = false;
      } finally {
        this.loading = false;
      }
    },
  },
});
