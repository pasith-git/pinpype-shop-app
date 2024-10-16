import { defineStore } from "pinia";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import type User from "@/interfaces/models/user.model";

export const usePreAuthStore = defineStore("pre-auth", () => {
  const isExpired = ref<undefined | boolean>(undefined);
  const checkpointIsCalled = ref<undefined | boolean>(undefined);

  return { isExpired, checkpointIsCalled };
});
