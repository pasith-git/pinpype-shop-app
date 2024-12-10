<script setup lang="tsx">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import { LoanApprovalStatus } from "@/interfaces/models/loanApproval.model";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import type DataTableFilter from "@/types/dataTableFilter";
import _ from "lodash";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DataNotFound from "~/components/DataNotFound.vue";
import Null from "~/components/feature/Null.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import PreLoad from "~/components/PreLoad.vue";
import TriDot from "~/components/TriDot.vue";
import { dateStr } from "~/constants/feature.constant";
import type Loan from "~/interfaces/models/loan.model";
import type LoanProgressType from "~/interfaces/models/loanProgressType.model";
import type { DynamicField } from "~/types/field";
import { Icon } from "@iconify/vue";
import Timeline from "primevue/timeline";
import Tooltip from "~/components/tooltips/Tooltip.vue";

const route = useRoute();

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const dn = computed(() => route.params?.["dn"]);

const dataTableFilters = ref<DataTableFilter>({
  limit: 10,
  filter_like_by_document_number: dn.value,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountLoans = ref("");
const numberOfRowPerPage = ref(15);

const {
  data: loanData,
  status,
  refresh: myLoanRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<Loan[]>>(apiPath.loan.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountLoans.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountLoans.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onRefresh() {
      myLoanRefresh();
    },
  }),
);

const { data: loanProgressTypeSelectors } = useAsyncData(`loanProgressTypeSelectors`, () =>
  $ppFetch<Response<LoanProgressType[]>>(apiPath.loanProgressType.getAll, {
    query: {
      filter_equal_by_is_result: false,
    },
    ignoreResponseError: true,
    method: "get",
  }),
);

watch(dataTableFilters, () => {
  myLoanRefresh();
});

const currentPage = ref(1);

const data = computed(() => {
  const result = (loanData.value?.data || []).map((value, index) => ({
    no: dataTableFilters.value.limit
      ? (index + 1 + (currentPage.value - 1) * dataTableFilters.value.limit).toString()
      : (index + 1).toString(),
    ...value,
    ...(value.created_at && {
      readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dbDatetimeWithoutSecond),
    }),
    latest_loan_approval: value.loan_approvals?.reduce((prev, current) =>
      current.loan_progress_type.order_number > prev.loan_progress_type.order_number
        ? current
        : prev,
    ),
    result_loan_approval: value.loan_approvals?.find(
      (v) => Object.keys(v.loan_consideration).length > 0,
    ),
    readable_created_at: dayjs.utc(value.created_at).tz().format(dateStr.dateTime),
    readable_updated_at: dayjs.utc(value.updated_at).tz().format(dateStr.dateTime),
  }));
  return result[0];
});

onMounted(() => {});

const sortloanProgressTypes = (loanProgressTypeList: any[]) => {
  return loanProgressTypeList.sort((a, b) => {
    if (a.order_number !== b.order_number) {
      return b.order_number - a.order_number;
    } else {
      return b.id - a.id;
    }
  });
};

const mutatedLoanApproval = computed<any>(() => {
  const result = sortloanProgressTypes(
    loanProgressTypeSelectors.value?.data.map((lp) => ({
      ...lp,
      _la: data.value?.loan_approvals?.find((la) => la.loan_progress_type_id === lp.id),
      is_approved: data.value?.loan_approvals?.find((la) => la.loan_progress_type_id === lp.id)
        ?.status,
    })) || [],
  );

  const highestApproved = result
    .filter((item) => item.is_approved === LoanApprovalStatus.APPROVED)
    .reduce((max, item) => (item.order_number > max.order_number ? item : max), {
      order_number: -Infinity,
      is_approved: "",
    });

  const highestRejected = result
    .filter((item) => item.is_approved === LoanApprovalStatus.REJECTED)
    .reduce((max, item) => (item.order_number > max.order_number ? item : max), {
      order_number: -Infinity,
      is_approved: "",
    });

  return result.map((v) => {
    return {
      ...v,
      ...(highestRejected.order_number > 0 &&
        highestRejected.order_number < v.order_number && {
          is_closed: true,
        }),
    };
  });
});

const globalSearchFieldFilter = ref<DynamicField>({
  name: "filter_global",
  type: "string",
  label: "Find your needs",
  value: "",
  disableLabel: true,
  inputAttributes: {
    placeholder: "Find your needs",
    class: "h-[40px] w-[350px]",
  },
});

const createdAtDateBetweenFieldFilter = ref<DynamicField>({
  name: "filter_date_time_between_by_created_at",
  type: "date",
  label: "Filter loan created at (between)",
  value: "",
  disableLabel: true,
  inputAttributes: {
    showTime: true,
    selectionMode: "range",
    placeholder: "Filter loan created at (between)",
    class: "h-[40px] w-[350px]",
  },
});

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "loan overview", url: "/loan-overview" },
    { name: `${dn.value}`, url: `/loan-overview/${dn.value}` },
  ]),
);

const loanStatus = ref(
  Object.values(LoanApprovalStatus).map((data) => ({
    name: data.toString(),
  })),
);

loanStatus.value.unshift({ name: "ALL" });

function handleApprovalTabChange(e: number) {
  let dataTableFiltersCurrent = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
  });
  const status = loanStatus.value[e]?.name;

  if (status === "ALL") {
    delete dataTableFiltersCurrent["filter_equal_by_result_consideration"];
  } else {
    dataTableFiltersCurrent = {
      ...dataTableFiltersCurrent,
      filter_equal_by_result_consideration: status,
    };
  }
  dataTableFilters.value = {
    ...dataTableFiltersCurrent,
  };
}

function handlePaginationChange(e: any) {
  dataTableFilters.value = removeObjectKeysWithFalsyValues({
    ...dataTableFilters.value,
    offset: (e - 1) * numberOfRowPerPage.value,
  }) as any;
  currentPage.value = e;
}

const isDisplayingProgresses = ref(false);

async function handleApprovalCardEvent(e: any) {
  switch (e.name) {
    case "approve":
      {
        const status = e.value;
        const resApproved = await $ppFetch<Response<any>>(apiPath.features.approved, {
          ignoreResponseError: true,
          method: "POST",
          body: {
            ...(status === LoanApprovalStatus.APPROVED && {
              loan_approval_id: e.id,
              status: LoanApprovalStatus.APPROVED,
            }),
            ...(status === LoanApprovalStatus.REJECTED && {
              loan_approval_id: e.id,
              status: LoanApprovalStatus.REJECTED,
            }),
            ...(e.comment && {
              comment: e.comment,
            }),
          },
        });
        if (!resApproved.errors) {
          if (e["document_file"]) {
            const formData = new FormData();
            formData.append("file", e["document_file"]);
            const resUploaded = await $ppFetch<Response<any>>(
              apiPath.file.upload + "/" + resApproved.data.id + "/approval",
              {
                ignoreResponseError: true,
                method: "post",
                body: formData,
              },
            );
            if (resUploaded.errors) {
              return addToast(JSON.stringify(resUploaded.errors), "error");
            }
          }

          addToast(`${_.capitalize(status)} successfully`, "success");
          const dataTableFiltersCurrent = dataTableFilters.value;
          if (currentPage.value > 1) {
            delete dataTableFiltersCurrent["offset"];
          }
          dataTableFilters.value = {
            ...dataTableFiltersCurrent,
          };
        } else {
          addToast(JSON.stringify(resApproved.errors), "error");
        }
      }
      break;
    case "display-progress":
      {
        const baseLoan: Loan = e.value;
        const loan = await $ppFetch<Response<Loan[]>>(apiPath.loan.getAll, {
          query: {
            filter_equal_by_id: baseLoan.id,
          },
        });

        const sortloanProgressTypes = (loanProgressTypeList: LoanProgressType[]) => {
          return loanProgressTypeList.sort((a, b) => {
            if (a.order_number !== b.order_number) {
              return b.order_number - a.order_number;
            } else {
              return b.id - a.id;
            }
          });
        };

        loanProgressTypeSelectors.value = {
          ...(loanProgressTypeSelectors.value as any),
          data: sortloanProgressTypes(
            loanProgressTypeSelectors.value?.data.map((lp) => ({
              ...lp,
              is_approved: loan.data[0]?.loan_approvals?.find(
                (la) => la.loan_progress_type_id === lp.id,
              )?.status,
            })) || [],
          ),
        };

        isDisplayingProgresses.value = e.isDisplayed;
      }
      break;
  }
}

function handleClear() {
  globalSearchFieldFilter.value.value = "";
  createdAtDateBetweenFieldFilter.value.value = "";

  dataTableFilters.value = {
    limit: 10,
  };
}

function handleSearch() {
  const createdAt = createdAtDateBetweenFieldFilter.value.value;
  const global = globalSearchFieldFilter.value.value;

  const createdAtBetween =
    createdAt && createdAt.length === 2
      ? [
          dayjs.utc(createdAt[0]).second(0).format(dateStr.dbDatetime),
          dayjs.utc(createdAt[1]).second(59).format(dateStr.dbDatetime),
        ].join(", ")
      : "";

  const dataTableFiltersCurrent = {
    ...dataTableFilters.value,
    ...(createdAtBetween && {
      filter_date_time_between_by_created_at: createdAtBetween,
    }),
    ...(global && {
      filter_global: global,
    }),
  };

  if (!global) {
    delete dataTableFiltersCurrent.filter_global;
  }

  if (currentPage.value > 1) {
    delete dataTableFiltersCurrent["offset"];
    currentPage.value = 1;
  }

  dataTableFilters.value = removeObjectKeysWithFalsyValues(dataTableFiltersCurrent) as any;
}

function handleFormSearchChange(e: any) {
  switch (e.name) {
    case "filter_global":
      {
        globalSearchFieldFilter.value.value = e.value;
      }
      break;
    case "filter_date_time_between_by_created_at":
      {
        createdAtDateBetweenFieldFilter.value.value = e.value;
      }
      break;
  }
}
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <div v-if="rowStatus === 'loading'" class="mt-2 min-h-[500px] flex items-center justify-center">
      <Spinner01 />
    </div>

    <div
      class="my-tasks-approval-lists overflow-auto grid h-full"
      v-if="rowStatus !== 'loading' && rowStatus === 'found'"
    >
      <div class="wrapper mt-5">
        <div
          class="grid gap-3 sm-grid-cols-1 md-grid-cols-1 lg-grid-cols-2 2xl-grid-cols-4 md:gap-x-3"
        >
          <div class="amazon-shadow m-2 rounded h-max">
            <div class="header p-4 pb-0">
              <div
                class="title flex justify-between items-end leading-none whitespace-nowrap gap-x-2"
              >
                <span class="title-name font-bold text-lg leading-none truncate">{{
                  data?.document_number
                }}</span>
                <span
                  class="tracking-date text-sm leading-none text-[var(--default-semi-text)] font-bold"
                  >{{ dayjs().to(dayjs.utc(data?.created_at)) }}</span
                >
              </div>
            </div>
            <div class="body p-4 pb-0 relative">
              <div class="approval-details flex flex-col gap-y-2">
                <div class="underline font-bold">ຂໍ້ມູນທົ່ວໄປ</div>
                <div class="department truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold">ສາຂາ:</span>
                  <span class="truncate flex items-center">
                    <Tooltip
                      :content="`${data?.loan_department?.name} - ${data?.loan_department?.code}`"
                    >
                      <span class="truncate flex items-center">
                        {{ `${data?.loan_department?.name} - ${data?.loan_department?.code}` }}
                      </span>
                    </Tooltip>
                  </span>
                </div>

                <div class="los truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ເລກທີ່ເອກະສານຂາເຂົ້າ LOS:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip :content="data?.los_document_number || ''">
                      <span class="truncate flex items-center">
                        {{ data?.los_document_number }}
                      </span>
                    </Tooltip>
                  </span>
                </div>
                <div class="los truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ຮູບແບບການທົບທວນ (ພິມ / ທົບທວນ):</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip :content="data?.review_type || ''">
                      <span class="truncate flex items-center">
                        {{ data?.review_type }}
                      </span>
                    </Tooltip>
                  </span>
                </div>
                <div class="document-received-date truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ວັນທີ່ຮັບເອກະສານ:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip
                      :content="
                        dayjs
                          .utc(data?.document_received_date)
                          .tz()
                          .format(dateStr.dbDatetimeWithoutSecondSlash)
                      "
                      v-if="dayjs.utc(data?.document_received_date).isValid()"
                    >
                      <span class="truncate flex items-center">
                        {{
                          dayjs
                            .utc(data?.document_received_date)
                            .tz()
                            .format(dateStr.dbDatetimeWithoutSecondSlash)
                        }}
                      </span>
                    </Tooltip>
                    <Null v-else />
                  </span>
                </div>
                <div class="file truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold">ເອກະສານແນບ:</span>
                  <span>
                    <FileIcon
                      :file-path="data?.file_path"
                      disable-download-popup-message
                      v-if="data?.file_path"
                    />
                    <Null v-else />
                  </span>
                </div>
                <div class="loan-permission-type truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ສິດກຳມະການ/ບຸກຄົນ:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip
                      :content="data?.loan_permission_type || ''"
                      v-if="data?.loan_permission_type"
                    >
                      <span class="truncate flex items-center">
                        {{ data?.loan_permission_type }}
                      </span>
                    </Tooltip>
                    <Null v-else />
                  </span>
                </div>
                <div class="responsible-by truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ວິຊາການຜູ້ທົບທວນ:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip
                      :content="
                        data?.responsible_by?.fullname || data?.responsible_by?.username || ''
                      "
                    >
                      <span class="truncate flex items-center">
                        {{ data?.responsible_by?.fullname || data?.responsible_by?.username }}
                      </span>
                    </Tooltip>
                  </span>
                </div>

                <div class="underline font-bold">ຂໍ້ມູນລູກຄ້າ ແລະ ຂໍ້ສະເໜີ</div>
                <div class="offered-by truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ຊື່ບໍລິສັດ/ວິສາຫະກິດ/ບຸກຄົນ:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip :content="data?.offered_by" v-if="data?.offered_by">
                      <span class="truncate flex items-center">
                        {{ data?.offered_by }}
                      </span>
                    </Tooltip>
                    <Null v-else />
                  </span>
                </div>
                <div class="else-offered-by truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ຜູ້ອຳນວຍການ/ເຈົ້າຂອງທຸລະກິດ:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip :content="data?.else_offered_by" v-if="data?.else_offered_by">
                      <span class="truncate flex items-center">
                        {{ data?.else_offered_by }}
                      </span>
                    </Tooltip>
                    <Null v-else />
                  </span>
                </div>
                <div class="loan-type-by truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold">ປະເພດສິນເຊື່ອ:</span>
                  <span class="truncate flex items-center">
                    <Tooltip :content="data?.loan_type?.name" v-if="data?.loan_type?.name">
                      <span class="truncate flex items-center">
                        {{ data?.loan_type?.name }}
                      </span>
                    </Tooltip>
                    <Null v-else />
                  </span>
                </div>
                <div class="loan-amount">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >{{ $t("Loan amount") }}:</span
                  >
                  <span class="font-bold text-lg">
                    {{ formatNumber(data?.loan_amount || 0) }} {{ data?.currency?.code }}</span
                  >
                </div>
                <div class="loan-target truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold">ເປົ້າໝາຍສະເໜີ:</span>
                  <span class="truncate flex items-center">
                    <Tooltip :content="data?.loan_target" v-if="data?.loan_target">
                      <span class="truncate flex items-center">
                        {{ data?.loan_target }}
                      </span>
                    </Tooltip>
                    <Null v-else />
                  </span>
                </div>

                <div class="underline font-bold">ຄວາມຄືບໜ້າເອກະສານ</div>
                <div class="review-completed-date truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ວັນທີ່ສຳເລັດທົບທວນ/ພິມ:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip
                      :content="
                        dayjs
                          .utc(data?.review_completed_date)
                          .tz()
                          .format(dateStr.dbDatetimeWithoutSecondSlash)
                      "
                      v-if="dayjs.utc(data?.document_received_date).isValid()"
                    >
                      <span class="truncate flex items-center">
                        {{
                          dayjs
                            .utc(data?.review_completed_date)
                            .tz()
                            .format(dateStr.dbDatetimeWithoutSecondSlash)
                        }}
                      </span>
                    </Tooltip>
                    <Null v-else />
                  </span>
                </div>
                <div class="all-task-completed-date truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ວັນທີ່ສຳເລັດ ສົ່ງແຈ້ງຕອບ/ມະຕິ:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip
                      :content="
                        dayjs
                          .utc(data?.all_task_completed_date)
                          .tz()
                          .format(dateStr.dbDatetimeWithoutSecondSlash)
                      "
                      v-if="dayjs.utc(data?.document_received_date).isValid()"
                    >
                      <span class="truncate flex items-center">
                        {{
                          dayjs
                            .utc(data?.all_task_completed_date)
                            .tz()
                            .format(dateStr.dbDatetimeWithoutSecondSlash)
                        }}
                      </span>
                    </Tooltip>
                    <Null v-else />
                  </span>
                </div>
                <div class="reported-by truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >ວິຊາການຜູ້ເຮັດແຈ້ງຕອບ:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip
                      :content="data?.reported_by?.fullname || data?.reported_by?.username || ''"
                    >
                      <span class="truncate flex items-center">
                        {{ data?.reported_by?.fullname || data?.reported_by?.username }}
                      </span>
                    </Tooltip>
                  </span>
                </div>
                <div class="description truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold">ໝາຍເຫດ:</span>
                  <span class="truncate flex items-center">
                    <Tooltip :content="data?.description" v-if="data?.description">
                      <span class="truncate flex items-center">
                        {{ data?.description }}
                      </span>
                    </Tooltip>
                    <Null v-else />
                  </span>
                </div>

                <Divider />

                <div class="sent-by truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold">ຂັ້ນຕອນລ່າສຸດ:</span>
                  <span class="truncate flex items-center">
                    <Tooltip :content="data?.latest_loan_approval?.loan_progress_type?.name || ''">
                      <span class="truncate flex items-center">
                        {{ data?.latest_loan_approval?.loan_progress_type?.name }}
                      </span>
                    </Tooltip>
                  </span>
                </div>

                <div class="result-consideration truncate flex">
                  <span class="mr-3 text-[var(--default-semi-text)] font-bold"
                    >{{ $t("Progress") }}:</span
                  >
                  <span class="truncate flex items-center">
                    <Tooltip
                      :content="
                        data?.result_loan_approval?.loan_consideration?.status || 'ດຳເນີນການ'
                      "
                    >
                      <span
                        class="truncate font-bold text-white rounded-sm py-1 px-1.5"
                        :class="{
                          ...(data?.result_loan_approval?.loan_consideration?.status !==
                            'APPROVED' &&
                            data?.result_loan_approval?.loan_consideration?.status !== 'REJECTED' &&
                            LoanApprovalStatus.PENDING && {
                              'bg-[#F77400]': true,
                            }),
                          ...(data?.result_loan_approval?.loan_consideration?.status ===
                            'APPROVED' && {
                            'bg-[#2CC76B]': true,
                          }),
                          ...(data?.result_loan_approval?.loan_consideration?.status ===
                            'REJECTED' && {
                            'bg-[var(--default-failed)]': true,
                          }),
                        }"
                      >
                        {{ data?.result_loan_approval?.loan_consideration?.status || "ດຳເນີນການ" }}
                      </span>
                    </Tooltip>
                  </span>
                </div>

                <div class="features w-full mt-4"></div>
              </div>
            </div>
          </div>
          <div class="2xl-col-span-3">
            <div class="lpt-tracking m-4">
              <template v-for="(item, index) in mutatedLoanApproval" :key="index">
                <div
                  class="lpt-item relative flex"
                  :class="{ 'opacity-40 pointer-events-none': item?.is_closed }"
                >
                  <div class="mr-3 flex items-center min-w-[150px]">
                    <div
                      class="flex justify-center w-full"
                      v-if="item?.is_approved && item?.is_approved !== LoanApprovalStatus.PENDING"
                    >
                      <template v-if="data?.file_path">
                        <div>ເອກະສານແນບ</div>
                        <FileIcon :file-path="data?.file_path" disable-download-popup-message />
                      </template>
                    </div>
                  </div>
                  <div class="status z-2 relative">
                    <div
                      class="circle p-1.2 bg-white shadow-sm border border-solid border-[#e2e8f0] rounded-50 flex items-center justify-center h-[30px] w-[30px]"
                    >
                      <Icon
                        icon="mdi:check-bold"
                        class="flex text-[var(--default-success)]"
                        v-if="item.is_approved === LoanApprovalStatus.APPROVED"
                      />
                      <Icon
                        icon="mdi:times"
                        class="flex text-[var(--default-failed)]"
                        v-if="item.is_approved === LoanApprovalStatus.REJECTED"
                      />
                      <Icon
                        icon="weui:time-filled"
                        class="flex text-[var(--default-warning)]"
                        v-if="item.is_approved === LoanApprovalStatus.PENDING"
                        height="none"
                        :style="{ width: '24px', height: '24px' }"
                      />
                      <Icon
                        icon="rivet-icons:question-mark-solid"
                        v-if="!item.is_approved"
                        height="none"
                        :style="{ width: '24px', height: '24px' }"
                      />
                    </div>
                    <div class="line w-[2px] absolute left-[50%] bg-gray-300 h-full"></div>
                  </div>
                  <div class="min-h-[50px] ml-3">
                    <div
                      class="text-lg font-bold"
                      :class="{
                        'text-[var(--default-failed)]':
                          item.is_approved === LoanApprovalStatus.REJECTED,
                      }"
                    >
                      {{ item?.name }}
                      <span v-if="item.is_approved === LoanApprovalStatus.REJECTED">(ສິ້ນສຸດ)</span>
                    </div>
                    <div
                      class="mb-3 mt-1"
                      v-if="item?.is_approved && item?.is_approved !== LoanApprovalStatus.PENDING"
                    >
                      <div class="font-extrabold text-sm text-[var(--default-semi-text)]">
                        {{
                          dayjs
                            .utc(item?._la?.approve_completed_date)
                            .tz()
                            .format(dateStr.dbDatetimeWithoutSecondSlash)
                        }}
                      </div>
                      <div class="flex mt-2 gap-2">
                        <Icon
                          icon="tdesign:user-circle-filled"
                          height="none"
                          :style="{ width: '40px', height: '40px' }"
                        />
                        <div>
                          <div v-if="item.is_approved === LoanApprovalStatus.APPROVED">
                            ອະນຸມັດໂດຍ:
                          </div>
                          <div v-if="item.is_approved === LoanApprovalStatus.REJECTED">
                            ປະຕິເສດໂດຍ:
                          </div>
                          <div class="font-bold">
                            {{
                              item?._la?.approved_by?.fullname || item?._la?.approved_by?.username
                            }}
                          </div>
                        </div>
                      </div>
                      <div class="mt-2">ຄຳຄິດເຫັນ:</div>
                      <div
                        class="comment rounded p-2 border-solid border border-[#d8d8d8] min-w-[250px] max-w-[800px] min-h-[100px] mt-1"
                      >
                        {{ item?._la?.comment }}
                      </div>
                    </div>
                  </div>
                </div>
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-2 min-h-[500px] flex flex-col" v-if="rowStatus === 'not found'">
      <DataNotFound class="my-auto" />
      <TriDot />
    </div>
  </PreLoad>
</template>

<style>
.approval-status-tabs .p-tab-active {
  border-color: var(--default-blue);
  color: var(--default-blue);
}

.approval-status-tabs .p-tablist-active-bar {
  background-color: var(--default-blue);
}

.drawer-progresses .p-drawer-content .p-timeline {
  margin: auto;
}
</style>
