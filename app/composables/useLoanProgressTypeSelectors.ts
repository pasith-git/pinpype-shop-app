import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import type DataTableFilter from "@/types/dataTableFilter";
import {
  createColumnHelper,
  FlexRender,
  getCoreRowModel,
  getExpandedRowModel,
  useVueTable,
  type TableOptionsWithReactiveData,
} from "@tanstack/vue-table";
import _ from "lodash";
import Breadcrumb from "~/components/Breadcrumb.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import Tooltip from "~/components/tooltips/Tooltip.vue";
import type Loan from "~/interfaces/models/loan.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type Report from "~/interfaces/models/report.model";
import { ReviewType } from "~/interfaces/models/reviewType.model";

export const useLoanProgressTypeSelector = async () => {
  const { $ppFetch } = useNuxtApp();
  return await useAsyncData(`loanProgressTypeSelectors`, () =>
    $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.selector, {
      ignoreResponseError: true,
      method: "get",
    }),
  );
};
