import { defineStore } from "pinia";
import { apiBaseUrl, apiPath } from "~/app/constants/api.constant";
import type Response from "~/app/interfaces/models/response.model";
import type User from "~/app/interfaces/models/user.model";

interface AuthState {
  loading: boolean;
  isAuthenticated: boolean | undefined;
  activeUser: User | undefined;
}

export const useAuthStore = defineStore("auth", {
  state: (): AuthState => ({
    loading: false as boolean,
    isAuthenticated: undefined as boolean | undefined,
    activeUser: undefined,
  }),
  actions: {
    setIsAuthenticated(isAuthenticated: boolean) {
      this.isAuthenticated = isAuthenticated;
    },
    async fetchAuth() {
      this.loading = true;
      try {
        const { data: checkpointData, error: errorCheckpoint } = await useFetch<Response<User>>(
          apiBaseUrl + apiPath.auth.checkpoint,
          {
            credentials: "include",
          },
        );
        if (errorCheckpoint.value?.data?.errors || errorCheckpoint.value?.data.status === 401) {
          const { error: errorRefreshToken } = await useFetch(
            apiBaseUrl + apiPath.auth.refreshToken,
            {
              method: "post",
              credentials: "include",
            },
          );
          if (
            errorRefreshToken.value?.data?.errors ||
            errorRefreshToken.value?.data.status === 401
          ) {
            this.isAuthenticated = false;
          } else {
            const { data: checkpointData } = await useFetch<Response<User>>(
              apiBaseUrl + apiPath.auth.checkpoint,
              {
                credentials: "include",
              },
            );
            this.activeUser = checkpointData.value?.data;
            this.isAuthenticated = true;
          }
        } else {
          this.activeUser = checkpointData.value?.data;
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
