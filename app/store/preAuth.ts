import type User from "@/interfaces/models/user.model";
import { defineStore } from "pinia";
import { apiPath } from "~/constants/api.constant";
import type Response from "~/interfaces/models/response.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";
import type Wallet from "~/interfaces/models/wallet.model";

export const usePreAuthStore = defineStore("pre-auth", () => {
  const isExpired = ref<undefined | boolean>(undefined);
  const checkpointIsCalled = ref<undefined | boolean>(undefined);
  const loading = ref(false);
  const isAuthenticated = ref<undefined | boolean>(undefined);
  const activeUser = ref<User | undefined>(undefined);
  const isForbidden = ref<boolean | undefined>(undefined);
  const status = ref<string>("");
  const featureStatus = ref<string>("");
  const appStatus = ref<string>("");
  const myWallets = ref<Wallet[]>([]);
  const shopTrackingUsers = ref<ShopTrackingUser[] | undefined>(undefined);

  function checkPermission(requiredPermissions: string[]) {}

  return {
    shopTrackingUsers,
    myWallets,
    isExpired,
    checkpointIsCalled,
    loading,
    isAuthenticated,
    activeUser,
    isForbidden,
    status,
    appStatus,
    featureStatus,
  };
});
