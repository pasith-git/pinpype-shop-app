import { defineStore } from "pinia";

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
        const { error } = await useFetch("http://localhost:8081/v1/auth/user");
        const errorData = error.value?.data.errors;
        if (
          typeof errorData === "string" &&
          errorData.toLowerCase() === "unauthorized"
        ) {
          this.isAuthenticated = false;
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
