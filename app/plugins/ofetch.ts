import {
  apiBpFileUploadUrl,
  apiPath,
  apiReconcileUrl,
  apiTelecomUrl,
} from "@/constants/api.constant";
import jwtDecode from "jwt-decode";
import { Headers, ofetch } from "ofetch";
import { useRouter } from "vue-router";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";

export function fetchJwtToken(token: string) {
  return jwtDecode(token) as { [key: string]: any };
}

type PPFetch = <T>(url: string, options?: any, raw?: boolean) => Promise<T>;
declare module "#app" {
  interface NuxtApp {
    $shopFetch: PPFetch;
    $bpFetch: PPFetch;
    $coreFetch: PPFetch;
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const config = useRuntimeConfig();
  const router = useRouter();
  const preAuthStore = usePreAuthStore();
  const featureStore = useFeatureStore();

  const instance = (url: string) =>
    ofetch.create({
      baseURL: url,
      credentials: "include",

      onResponseError(error) {
        console.error(error.response);
      },
      onRequestError({ error }) {
        console.error(error);
      },
    });

  const refreshSessionCookie = async (): Promise<any> => {
    const response = await ofetch(apiPath.auth.refreshToken, {
      ignoreResponseError: true,
      baseURL: config.app.baseApiUri,
      method: "POST",
      credentials: "include",
      headers: {
        ...(localStorage.getItem("refresh_token") && {
          Authorization: `Bearer ${localStorage.getItem("refresh_token")}`,
        }),
      },
    });

    if (response && response.status === 200) {
      localStorage.setItem("auth_token", response.data.auth_token);
    }

    return response;
  };

  const bpFetch: PPFetch = async <T>(url: string, options: any = {}): Promise<T> => {
    const fetchWithRetry = async (): Promise<T> => {
      return instance(apiBpFileUploadUrl)(url, {
        credentials: "omit",
        ...options,
        headers: {
          ...(localStorage.getItem("auth_token") && {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          }),
          ...options.headers,
        },
        onRequestError({ error }) {
          console.error("Request error:", error);
          options.onRequestError?.();
        },
        onRequest({ request, options: requestOptions }) {
          requestOptions.headers = new Headers(requestOptions.headers);
          if (localStorage.getItem("auth_token")) {
            requestOptions.headers.set(
              "Authorization",
              `Bearer ${localStorage.getItem("auth_token")}`,
            );
          }
          options.onRequest?.(request);
        },
        onResponse(context: any) {
          if (context.response.ok) {
            preAuthStore.isForbidden = false;
            options.onSuccess?.();
            options.onResponse?.(context);
          }
        },
        onResponseError: async (error) => {
          try {
            console.error("Error response received:", error);
            options.onResponseError?.(error);
            featureStore.globalLoading = true;
          } catch (e) {
          } finally {
            featureStore.globalLoading = false;
          }
        },
      });
    };

    return fetchWithRetry();
  };

  const coreFetch: PPFetch = async <T>(url: string, options: any = {}): Promise<T> => {
    const fetchWithRetry = async (): Promise<T> => {
      return instance(config.app.baseApiUri)(url, {
        ...options,
        headers: {
          ...(localStorage.getItem("auth_token") && {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          }),
          ...options.headers,
        },
        onRequestError(context) {
          options.onRequestError?.();
        },
        onRequest(req) {
          options.onRequest?.(req.request);
        },
        onResponse(context: any) {
          if (context.response.ok) {
            preAuthStore.isForbidden = false;
            options.onSuccess?.();
            options.onResponse?.(context);
          }
        },
        onResponseError: async (error: any) => {
          try {
            console.error("Error response received:", error);
            options.onResponseError?.(error);
            featureStore.globalLoading = true;
            const xStatus = error.response.headers.get("X-status");
            if (xStatus) {
              preAuthStore.status = xStatus;
              preAuthStore.appStatus = error.response._data?.message || "";
              preAuthStore.isForbidden = true;
            }

            if (error.response.status === 401) {
              console.error("Session cookie expired. Refreshing...");

              const refreshTokenResponse = await refreshSessionCookie();

              if (refreshTokenResponse && refreshTokenResponse.status === 200) {
                console.log("Session cookie refreshed. Retrying original request...");
                preAuthStore.isForbidden = false;
                const response = await shopFetch(url, {
                  ...options,
                });
                options.onRefresh?.(response);
              } else {
                console.error("Session cookie has expired");
                options.onExpired?.(refreshTokenResponse);
                preAuthStore.isAuthenticated = false;
                router.replace("/sign-in");
              }
            } else {
              options.onFailed?.(error.response);
            }
          } catch (e) {
          } finally {
            featureStore.globalLoading = false;
            preAuthStore.loading = false;
          }
        },
      });
    };

    return fetchWithRetry();
  };

  const shopFetch: PPFetch = async <T>(
    url: string,
    options: any = {},
    raw?: boolean,
  ): Promise<T> => {
    const fetchWithRetry = async (): Promise<T> => {
      const finalOptions = {
        ...options,
        headers: {
          ...(localStorage.getItem("auth_token") && {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          }),
          ...options.headers,
        },
        onRequestError(context) {
          options.onRequestError?.();
        },
        onRequest(req) {
          options.onRequest?.(req.request);
        },
        onResponse(context: any) {
          if (context.request.includes("checkpoint")) {
            const featureStatus =
              `${context.response.headers.get("event-message") || ""}`.toUpperCase();
            preAuthStore.featureStatus = featureStatus;
          }

          if (context.response.ok) {
            preAuthStore.isForbidden = false;
            options.onSuccess?.();
            options.onResponse?.(context);
          }
        },
        onResponseError: async (error: any) => {
          try {
            console.error("Error response received:", error);
            options.onResponseError?.(error);
            featureStore.globalLoading = true;
            const xStatus = error.response.headers.get("X-status");
            if (xStatus) {
              preAuthStore.status = xStatus;
              preAuthStore.appStatus = error.response._data?.message || "";
              preAuthStore.isForbidden = true;
            }

            if (error.response.status === 401) {
              console.error("Session cookie expired. Refreshing...");

              const refreshTokenResponse = await refreshSessionCookie();

              if (refreshTokenResponse && refreshTokenResponse.status === 200) {
                console.log("Session cookie refreshed. Retrying original request...");
                preAuthStore.isForbidden = false;
                const response = await shopFetch(url, {
                  ...options,
                });
                options.onRefresh?.(response);
              } else {
                console.error("Session cookie has expired");
                options.onExpired?.(refreshTokenResponse);
                preAuthStore.isAuthenticated = false;
                if (preAuthStore.checkpointIsCalled) {
                  router.replace("/sign-in");
                }
              }
            } else {
              options.onFailed?.(error.response);
            }
          } catch (e) {
          } finally {
            featureStore.globalLoading = false;
            preAuthStore.loading = false;
          }
        },
      };

      if (raw) {
        return instance(config.app.baseApiUri).raw(url, finalOptions) as unknown as T;
      }

      return instance(config.app.baseApiUri)(url, finalOptions);
    };

    return fetchWithRetry();
  };

  return {
    provide: {
      ofetch: instance,
      bpFetch,
      shopFetch,
      coreFetch,
    },
  };
});
