import { ofetch } from "ofetch";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import { useAuthStore } from "@/store/auth";
import { useRouter } from "vue-router";

type PPFetch = <T>(url: string, options?: any) => Promise<T>;
declare module "#app" {
  interface NuxtApp {
    $ppFetch: PPFetch;
  }
}

export default defineNuxtPlugin((nuxtApp) => {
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
          options.onError?.();
        },
        onRequest({ request }) {
          console.log("Request override:", request);
          options.onRequest?.(request); // Call custom onRequest if provided
        },
        onResponse(context: any) {
          options.onSuccess?.();
          options.onResponse?.(context);
        },
        onResponseError: async (error) => {
          options.onResponseError?.(error);
          console.error("Error response received:", error);

          // Check if the error is related to authentication (adjust based on your error structure)
          if (error.response.status === 401) {
            console.log("Session cookie expired. Refreshing...");

            const refreshSuccess = await refreshSessionCookie(); // Attempt to refresh the session

            if (refreshSuccess) {
              console.log("Session cookie refreshed. Retrying original request...");
              return options.onRefresh?.(); // Retry the original request after refreshing
            } else {
              options.onError?.();
            }
          }
          /* throw error; */ // Rethrow the error if not 401
        },
      });
    };

    return fetchWithRetry(); // Call the fetch function with retry logic
  };

  return {
    provide: {
      ofetch: instance,
      ppFetch,
    },
  };
});
