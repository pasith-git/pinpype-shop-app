import { apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";

export const useLoanProgressTypeSelector = async () => {
  const { $ppFetch } = useNuxtApp();
  return await useAsyncData(`loanProgressTypeSelectors`, () =>
    $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.selector, {
      ignoreResponseError: true,
      method: "get",
    }),
  );
};
