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
        onExpired() {
          preAuthStore.isAuthenticated = false;
          options.onExpired?.();
        },
        onRequestError() {
          preAuthStore.isAuthenticated = false;
          options.onRequestError?.();
        },

        onRefresh() {
          $ppFetch<Response<User>>(apiPath.auth.checkpoint, {
            credentials: "include",
          }).then((res) => {
            preAuthStore.isAuthenticated = true;
            preAuthStore.activeUser = res.data;
          });
        },
        onSuccess() {
          preAuthStore.isAuthenticated = true;
          options.onSuccess?.();
        },
        onResponse(response: any) {
          preAuthStore.checkpointIsCalled = true;
        },
      });

      return resAuth
        .then((res) => {
          preAuthStore.activeUser = res.data;
        })
        .finally(() => {
          preAuthStore.loading = false;
        });
    }
  }

  async function fetchUnAuth(options?: any) {
    preAuthStore.loading = true;
    const resAuth = $ppFetch<Response<User>>(apiBaseUrl + apiPath.auth.checkpoint, {
      credentials: "include",
      onRequestError(request: any) {
        options?.onRequestError?.(request);
      },
      onResponse(response: any) {
        options?.onResponse?.(response);
      },
      onResponseError(context: any) {
        if (context.response.status === 403) {
          preAuthStore.isForbidden = true;
        }

        options?.onResponseError?.(context);
      },
    });

    return resAuth
      .then((res) => {})
      .finally(() => {
        preAuthStore.loading = false;
      });
  }

  return { fetchAuth, fetchUnAuth };
});
