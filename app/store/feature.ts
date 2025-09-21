import { defineStore } from "pinia";
import type Menu from "~/interfaces/models/menu.model";

export const useFeatureStore = defineStore("feature", () => {
  const currencySymbol = ref("₭");
  const laoVat = ref(0.1);
  const block = ref<boolean | undefined>(undefined);
  const activeTabs = ref<Menu[]>([]);
  const globalLoading = ref<boolean>(false);
  const telecomCheckPendingUpdateTriggered = ref<boolean>(false);
  const triggerCount = ref<number>(0);
  return {
    block,
    globalLoading,
    activeTabs,
    telecomCheckPendingUpdateTriggered,
    triggerCount,
    currencySymbol,
    laoVat,
  };
});
