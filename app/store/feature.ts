import { defineStore } from "pinia";

export const useFeatureStore = defineStore("feature", () => {
  const block = ref<boolean | undefined>(undefined);
  const globalLoading = ref<boolean>(false);
  return { block, globalLoading };
});
