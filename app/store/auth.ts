import { defineStore } from "pinia";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import type User from "@/interfaces/models/user.model";
import { usePreAuthStore } from "./preAuth";

export const useAuthStore = defineStore("auth", () => {
  const { $ppFetch } = useNuxtApp();
  const preAuthStore = usePreAuthStore();

  async function fetchAuth(options?: any) {
    if (!preAuthStore.checkpointIsCalled) {
      preAuthStore.loading = true;
      const resAuth = $ppFetch<Response<User>>(apiPath.auth.checkpoint, {
        credentials: "include",
        onRequest() {
          options.onRequest?.();
        },
        onFailed() {
          options.onFailed?.();
        },
        onExpired(res) {
          preAuthStore.isAuthenticated = false;
          options.onExpired?.(res);
        },
        onRequestError() {
          preAuthStore.isAuthenticated = false;
          options.onRequestError?.();
        },

        onRefresh(response: any) {
          preAuthStore.isAuthenticated = true;
          preAuthStore.activeUser = response.data;
          localStorage.setItem("active_user", JSON.stringify(response.data));
        },
        onSuccess() {
          preAuthStore.isAuthenticated = true;
          options.onSuccess?.();
        },
        onResponse(response: any) {
          preAuthStore.checkpointIsCalled = true;
        },
      });

      return resAuth.then((res) => {
        preAuthStore.activeUser = res.data;
        localStorage.setItem("active_user", JSON.stringify(res.data));
      });
    }
  }

  async function fetchUnAuth(options?: any) {
    preAuthStore.loading = true;
    const resUnAuth = $ppFetch<Response<User>>(apiBaseUrl + apiPath.auth.checkpoint, {
      credentials: "include",
      onRequest() {
        options.onRequest?.();
      },
      onRequestError(request: any) {
        options?.onRequestError?.(request);
      },
      onResponse(response: any) {
        options?.onResponse?.(response);
      },
      onResponseError(context: any) {
        options?.onResponseError?.(context);
      },
    });

    return resUnAuth;
  }

  return { fetchAuth, fetchUnAuth };
});
