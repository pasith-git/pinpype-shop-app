import { useAuthStore } from "@/store/auth";
import { usePreAuthStore } from "~/store/preAuth";

export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
  const router = useRouter();
  if (import.meta.client) {
    authStore
      .fetchAuth({
        onRequestError() {
          router.push("/sign-in");
        },
        onExpired() {
          router.push("/sign-in");
        },
      })
      .then();
    return;
  }
});
