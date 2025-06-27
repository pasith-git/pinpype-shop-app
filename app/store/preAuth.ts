import type User from "@/interfaces/models/user.model";
import { defineStore } from "pinia";

export const usePreAuthStore = defineStore("pre-auth", () => {
  const isExpired = ref<undefined | boolean>(undefined);
  const checkpointIsCalled = ref<undefined | boolean>(undefined);
  const loading = ref(false);
  const isAuthenticated = ref<undefined | boolean>(undefined);
  const activeUser = ref<User | undefined>(undefined);
  const isForbidden = ref<boolean | undefined>(undefined);
  const status = ref<string>("");
  const appStatus = ref<string>("");

  function checkPermission(requiredPermissions: string[]) {}

  return {
    isExpired,
    checkpointIsCalled,
    loading,
    isAuthenticated,
    activeUser,
    isForbidden,
    status,
    appStatus,
  };
});
