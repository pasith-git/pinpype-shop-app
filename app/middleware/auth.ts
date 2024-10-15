import { useAuthStore } from "@/store/auth";

export default defineNuxtRouteMiddleware(async (to, from) => {
  const authStore = useAuthStore();
  const router = useRouter();
  authStore
    .fetchAuth({
      onError() {
        router.push("/sign-in");
      },
    })
    .then();
});
