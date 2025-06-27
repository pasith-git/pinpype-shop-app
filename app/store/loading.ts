import { defineStore } from "pinia";

export const useLoadingStore = defineStore("loading", () => {
  const processMarkingAsSuccessOnCheckingPending = ref(false);
  const processMarkingAsRefundedOnCheckingPending = ref(false);
  const processMarkingAsSuccessOnCheckingBalances = ref(false);
  const processMarkingAsRefundedOnCheckingBalances = ref(false);

  return {
    processMarkingAsSuccessOnCheckingPending,
    processMarkingAsRefundedOnCheckingPending,
    processMarkingAsSuccessOnCheckingBalances,
    processMarkingAsRefundedOnCheckingBalances,
  };
});
