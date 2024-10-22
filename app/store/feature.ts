import { defineStore } from "pinia";

export const useFeatureStore = defineStore("feature", () => {
  const block = ref<boolean | undefined>(undefined);
  return { block };
});
