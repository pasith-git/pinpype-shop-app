import {
  apiBaseUrl,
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

export const authToken =
  "eyJhbGciOiJIUzUxMiJ9.eyJzdWIiOiJCQ0VMMjQ2MiIsImV4cCI6MTczNzUyNjc5NiwiaWF0IjoxNzM3NTA4Nzk2fQ.op0-o2BuWlXNEg492bYDxY_19t0u1ZWoOUQE2T5AbJbba2aRdgfP4a3lZcUcZWijValv2rZbUob8eBafIiZ4RA";

export const authTokenReconcile =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1bmlxdWVfbmFtZSI6IkJDRUwyNDYyIiwicm9sZSI6IlVzZXJzIiwidXNlckJyYW5jaCI6Ijg4ODAxMCIsInVzZXJCcmFuY2hObSI6IkJDRUwgUFVCTElDLUhFQUQgT0ZGSUNFIiwidXNlckRlcHQiOiJJVCIsInVzZXJSZXF1ZXN0IjoiQkNFTDI0NjIiLCJzdGFmZk5vIjoiMDI1NDEiLCJ1c2VyTm1FIjoiUEFTSVRIIFZPTkdOT1JLRU8iLCJ1c2VyTGV2ZWwiOiIxIiwidXNlckF1dGhMZXZlbCI6IjAiLCJ1c2VyU3RhdHVzIjoiTiIsInVzZXJMaW1pdHMiOlt7IkNDWSI6IkxBSyIsIkNBU0hfV0RfTUFYIjoiMjAwMDAwMDAuMDAiLCJUUkZfTUFYIjoiMjAwMDAwMDAuMDAifSx7IkNDWSI6IlVTRCIsIkNBU0hfV0RfTUFYIjoiMjAwMC4wMCIsIlRSRl9NQVgiOiIyMDAwLjAwIn0seyJDQ1kiOiJUSEIiLCJDQVNIX1dEX01BWCI6IjgwMDAwLjAwIiwiVFJGX01BWCI6IjgwMDAwLjAwIn1dLCJzcE1lbnUiOnRydWUsImlzQ29wIjpmYWxzZSwiaXNJdEhxIjp0cnVlLCJpc1ZpcERlcCI6ZmFsc2UsInNwTWVudTEiOnRydWUsInVzZXJSb2xlcyI6eyJleFNvdXJjZSI6IkNPVU5URVIiLCJ4UmVmIjoiQ1VTUklOUTI1MDEyMTEzMDQyNzIxMDMiLCJ1c2VyUmVxdWVzdCI6IjAyNTQxIiwidXNlckJyYW5jaCI6Ijg4ODAxMCIsInVzZXJSb2xlIjp7InJvbGVOYW1lIjoiVEVMTEVSMSIsImxpc3RSdWxlIjpbeyJydWxlTmFtZSI6IlJVTEVfVEVMRUNPTSJ9LHsicnVsZU5hbWUiOiJSVUxFX0VMRUNUUklDIn0seyJydWxlTmFtZSI6IlJVTEVfV0FURVIifSx7InJ1bGVOYW1lIjoiUlVMRV9MRUFTSU5HIn0seyJydWxlTmFtZSI6IlJVTEVfSU5TVVJBTkNFIn1dfSwicmVzcENvZGUiOiIwMCIsInJlc3BERVNDIjoiT3BlcmF0aW9uIFN1Y2Nlc3MifSwiYnJvd3NlcklkIjoiWkdXQ0pVckRDZURSNXVlUHhYRWMiLCJuYmYiOjE3Mzc0Mzk0NjcsImV4cCI6MTczNzQ1Mzg2NywiaWF0IjoxNzM3NDM5NDY3fQ.jthp8S6oR8UugTzyrK6LJCqBES7Sy8kRJWyIM18QGOo";

export function fetchJwtToken(token: string) {
  return jwtDecode(token) as { [key: string]: any };
}

type PPFetch = <T>(url: string, options?: any) => Promise<T>;
declare module "#app" {
  interface NuxtApp {
    $ppFetch: PPFetch;
    $bpFetch: PPFetch;
    $bprcFetch: PPFetch;
    $bptlcFetch: PPFetch;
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
        console.error(error.response);
      },
      onRequestError({ error }) {
        console.error(error);
      },
    });

  const refreshSessionCookie = async (): Promise<any> => {
    const response = await ofetch(apiPath.auth.refreshToken, {
      ignoreResponseError: true,
      baseURL: apiBaseUrl,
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

  const bprcFetch: PPFetch = async <T>(url: string, options: any = {}): Promise<T> => {
    const fetchWithRetry = async (): Promise<T> => {
      return instance(apiReconcileUrl)(url, {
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
          requestOptions.headers.set("Authorization", `Bearer ${authTokenReconcile}`);
          requestOptions.headers.set("Content-type", `application/json`);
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
            console.error(e);
          } finally {
            featureStore.globalLoading = false;
          }
        },
      });
    };

    return fetchWithRetry();
  };

  const bptlcFetch: PPFetch = async <T>(url: string, options: any = {}): Promise<T> => {
    const fetchWithRetry = async (): Promise<T> => {
      return instance(apiTelecomUrl)(url, {
        credentials: "omit",
        ...options,
        headers: {
          ...(localStorage.getItem("auth_token") && {
            Authorization: `Bearer ${localStorage.getItem("auth_token")}`,
          }),
          ...options.headers,
        },
        onRequestError({ error, ...context }) {
          console.error("Request error:", error);
          options.onRequestError?.();
        },
        onRequest({ request, options: requestOptions }) {
          requestOptions.headers = new Headers(requestOptions.headers);
          requestOptions.headers.set("Authorization", `Bearer ${authTokenReconcile}`);
          requestOptions.headers.set("Content-type", `application/json`);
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
            console.error(e);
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
                const response = await ppFetch(url, {
                  ...options,
                });
                options.onRefresh?.(response);
              } else {
                localStorage.clear();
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
      });
    };

    return fetchWithRetry();
  };

  return {
    provide: {
      ofetch: instance,
      bpFetch,
      ppFetch,
      bprcFetch,
      bptlcFetch,
    },
  };
});
