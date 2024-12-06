import { ofetch } from "ofetch";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import { useAuthStore } from "@/store/auth";
import { useRouter } from "vue-router";
import { usePreAuthStore } from "~/store/preAuth";
import { useFeatureStore } from "~/store/feature";

type PPFetch = <T>(url: string, options?: any) => Promise<T>;
declare module "#app" {
  interface NuxtApp {
    $ppFetch: PPFetch;
  }
}

export default defineNuxtPlugin((nuxtApp) => {
  const router = useRouter();
  const preAuthStore = usePreAuthStore();
  const featureStore = useFeatureStore();
  const instance = ofetch.create({
    baseURL: apiBaseUrl,
    credentials: "include",
    onRequest({ request }) {
      console.log(request);
    },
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
      credentials: "include", // Include cookies in the request
    });

    return response && response.status === 200; // Adjust based on your API response
  };

  const ppFetch: PPFetch = async <T>(url: string, options: any = {}): Promise<T> => {
    const fetchWithRetry = async (): Promise<T> => {
      return instance(url, {
        ...options,
        onRequestError({ error }) {
          console.log("Request error:", error);
          options.onRequestError?.();
        },
        onRequest({ request }) {
          // console.log("Request override:", request);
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
                // if (!preAuthStore.isAuthenticated) {
                //   router.push({ name: "user-not-active" });
                // }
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
      ppFetch,
    },
  };
});
