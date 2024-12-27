import { apiBaseUrl, apiBpFileUploadUrl, apiPath } from "@/constants/api.constant";
import { Headers, ofetch } from "ofetch";
import { useRouter } from "vue-router";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";

type PPFetch = <T>(url: string, options?: any) => Promise<T>;
declare module "#app" {
  interface NuxtApp {
    $ppFetch: PPFetch;
    $bpFetch: PPFetch;
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter();
  const preAuthStore = usePreAuthStore();
  const featureStore = useFeatureStore();
  const instance = (url: string) =>
    ofetch.create({
      baseURL: url,
      credentials: "include",

      onResponseError(error) {
        console.log(error.response);
      },
      onRequestError({ error }) {
        console.error(error);
      },
    });

  const refreshSessionCookie = async (): Promise<boolean> => {
    const response = await ofetch(apiPath.auth.refreshToken, {
      ignoreResponseError: true,
      baseURL: apiBaseUrl,
      method: "POST",
      credentials: "include",
    });

    return response && response.status === 200;
  };

  const bpFetch: PPFetch = async <T>(url: string, options: any = {}): Promise<T> => {
    const fetchWithRetry = async (): Promise<T> => {
      return instance(apiBpFileUploadUrl)(url, {
        credentials: "omit",
        onRequestError({ error }) {
          console.log("Request error:", error);
          options.onRequestError?.();
        },
        onRequest({ request, options: requestOptions }) {
          requestOptions.headers = new Headers(requestOptions.headers);
          requestOptions.headers.set(
            "Authorization",
            "Bearer eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJCQ0VMMjQ2MiIsImV4cCI6MTczNTI5OTQ4OSwiaWF0IjoxNzM1MjgxNDg5fQ.MRI6brHdO0InrfNdJdYlG9Yqp3mZhl1isWDws2zGm7wMfGCFc-mFMt5WgMEFRC07vdyU6J1O_hkKwv9XvG89aA",
          );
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
            console.log(e);
          } finally {
            featureStore.globalLoading = false;
          }
        },
      });
    };

    return fetchWithRetry();
  };

  const ppFetch: PPFetch = async <T>(url: string, options: any = {}): Promise<T> => {
    const fetchWithRetry = async (): Promise<T> => {
      return instance(apiBaseUrl)(url, {
        ...options,
        onRequestError({ error }) {
          console.log("Request error:", error);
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
        onResponseError: async (error) => {
          try {
            console.error("Error response received:", error);
            options.onResponseError?.(error);
            featureStore.globalLoading = true;
            if (error.response.status === 403) {
              preAuthStore.isForbidden = true;
            }
            if (error.response.status === 401) {
              console.log("Session cookie expired. Refreshing...");

              const refreshSuccess = await refreshSessionCookie();

              if (refreshSuccess) {
                console.log("Session cookie refreshed. Retrying original request...");
                preAuthStore.isForbidden = false;
                options.onRefresh?.();
              } else {
                console.log("Session cookie has expired");
                options.onExpired?.();
                if (preAuthStore.checkpointIsCalled) {
                  router.replace("/sign-in");
                }
              }
            }
          } catch (e) {
          } finally {
            featureStore.globalLoading = false;
          }
        },
      });
    };

    return fetchWithRetry();
  };

  return {
    provide: {
      ofetch: instance,
      bpFetch,
      ppFetch,
    },
  };
});
