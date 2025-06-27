<script setup lang="tsx">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import { useToast } from "@/lib/toast/useToast";
import type { DynamicField } from "@/types/field";
import { Icon } from "@iconify/vue";
import _ from "lodash";
import { storeToRefs } from "pinia";
import Divider from "primevue/divider";
import Breadcrumb from "~/components/Breadcrumb.vue";
import ConfirmPopper from "~/components/features/ConfirmPopper.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import message from "~/constants/message.constant";
import type Response from "~/interfaces/models/response.model";
import {
  telecomReconcileProviders,
  telecomReconcileReadableProviders,
  type TelecomComparedFile,
  type TelecomComparedFileFile,
} from "~/interfaces/models/telecom.model";
import type TokenReconcile from "~/interfaces/models/tokenReconcile.model";
import { telecomUploadComparedFileSchema } from "~/schemas/telecom.schema";
import { usePreAuthStore } from "~/store/preAuth";
import { generateBreadcrumb } from "~/utils/feature";
import PopoverTokenReconcile from "~/views/PopoverTokenReconcile.vue";

const comparedFileData = ref<TelecomComparedFile | null>(null);
const comparedFileFileData = ref<TelecomComparedFileFile | null>(null);
const dialyData = ref<TelecomComparedFile | null>(null);

const preAuthStore = usePreAuthStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $bpFetch, $bprcFetch, $bptlcFetch } = useNuxtApp();

const { $ppFetch } = useNuxtApp();

const op = ref();
const selectedTokenReconcile = ref();

const isCreating = ref(false);
const isUpdating = ref(false);
const isUploading = ref(false);
const isComparing = ref(false);
const isComparingFile = ref(false);
const isChecking = ref(false);

const globalSearch = ref("");

const {
  nonUndefinedValue: dataTableFilters,
  update: updateDataTableFilters,
  reset: resetDateTableFilters,
} = useRefRef<{ [key: string]: any }>({
  name: "data_filters",
  currentPage: 1,
  globalSearch: "",
  filter_equal_by_status: "pending",
  exclude_fields: "token_reconcile.telecom_reconciles",
});

const rowStatus = ref<RowStatus>("idle");

const totalCountTokenReconcile = ref("");

const {
  data: baseTokenReconcileData,
  status,
  refresh: tokenReconcileRefresh,
} = useAsyncData(`data:${dataTableFilters.value}`, () =>
  $ppFetch<Response<TokenReconcile[]>>(apiPath.tokenReconcile.getAll, {
    query: dataTableFilters.value,
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountTokenReconcile.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountTokenReconcile.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError(context: any) {
      if (context.response.status === 403) {
      }
      rowStatus.value = "not found";
    },
    onRefresh() {
      tokenReconcileRefresh();
    },
  }),
);

const tokenReconcileData = ref<TokenReconcile[]>([]);
const originalTokenReconcileData = ref<TokenReconcile[]>([]);

const tokenReconciledataLength = ref(0);

watch(originalTokenReconcileData, (v) => {
  tokenReconciledataLength.value = v.length;
});

watch(
  () => baseTokenReconcileData.value?.data || [],
  (v) => {
    const result = v || [];
    if (result.length > 0) {
      rowStatus.value = "found";
    } else {
      rowStatus.value = "not found";
    }
    tokenReconcileData.value = result;
    originalTokenReconcileData.value = v || [];
  },
);

const telecomProviderField = useRefRef<DynamicField>({
  name: "telecom_provider",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: telecomReconcileProviders,
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

const comparedFileField = useRefRef<DynamicField>({
  name: "compared_file",
  type: "file2",
  label: "ເລືອກໄຟລ໌",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full !max-w-[600px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກໄຟລ໌",
    class: "h-[35px]",
  },
});

function handleFormFieldsChange(e: any) {
  if (e.isNull === undefined) {
    telecomProviderField.update("value", e.value, e.name);
    comparedFileField.update("value", e.value, e.name);
  } else {
  }
}

async function handleFormUploadSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        tokenReconcileRefresh();
        addToast("ອັບໂຫລດໄຟລ໌ສຳເລັດ", "success");
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isUploading.value = true;
    const telecomDate =
      e.telecom_date && e.telecom_date.length === 2
        ? [
            dayjs(e.telecom_date[0]).utc(true).format("YYYY-MM-DD"),
            dayjs(e.telecom_date[1]).utc(true).format("YYYY-MM-DD"),
          ]
        : "";
    const formData = new FormData();
    formData.append("partner_name", e.telecom_provider?.id || "");
    formData.append("file", e.compared_file || "");
    const res = await $ppFetch<Response<any>>(apiPath.reconcile.operateReconcile, {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "POST",
      body: formData,
    });
    handleResponse(res);
  } finally {
    isUploading.value = false;
  }
}

const displayTokenReconcile = (event, tokenReconcile) => {
  op.value.hide();

  if (selectedTokenReconcile.value?.id === tokenReconcile.id) {
    selectedTokenReconcile.value = null;
  } else {
    selectedTokenReconcile.value = tokenReconcile;

    nextTick(() => {
      op.value.show(event);
    });
  }
};

const handleDownloadReconcile = async (tokenReconcile) => {
  function handleResponse(res: any) {
    if (res.status === 200) {
      addToast("ດາວໂຫລດໄຟລ໌ສຳເລັດ", "success");

      const result = _.map(
        (res.data || []).map((v, i) => ({
          ...v,
        })),
        (obj) => _.pick(obj, ["trxno", "txtime", "cusid", "custype", "txamt", "pvdid"]),
      );
      exportTableToExcelFromJson(result, `report (${tokenReconcile.file_name})`, [
        ["trxno", "txtime", "cusid", "custype", "txamt", "pvdid"],
      ]);
    } else {
      addToast(JSON.stringify(res.errors), "error");
    }
  }
  const res = await $ppFetch<Response<any>>(
    apiPath.telecomReconcile.getAll +
      `?filter_equal_by_telecom_reconcile_type=reconcile_data&filter_equal_by_token_id=${tokenReconcile.token_id}`,
    {
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
      method: "GET",
    },
  );
  handleResponse(res);
};

function handleOnConfirmPopoverTokenReconcile(data: TokenReconcile) {
  op.value.hide();
  tokenReconcileRefresh();
}

async function handleRemoveTokenReconcile(data: TokenReconcile) {
  function handleResponse(res: any) {
    if (res.status === 200) {
      addToast(message.deleted, "success");
      tokenReconcileRefresh();
    } else {
      addToast(JSON.stringify(res.errors), "error");
    }
  }
  try {
    const res = await $ppFetch<Response<any>>(
      apiPath.reconcile.deleteReconcile + `/${data.token_id}`,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "DELETE",
      },
    );
    handleResponse(res);
  } finally {
  }
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ດັດແກ້ແບບໃໝ່", url: "/management/reconciles" },
  ]),
);
</script>

<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <div
      class="telecom-summary rounded-md border border-solid border-[#d8d8d8] overflow-auto h-full"
    >
      <Popover ref="op">
        <div v-if="selectedTokenReconcile" class="p-1 w-[40rem]">
          <div class="text-lg font-bold">ຈັດການ</div>
          <Divider />
          <PopoverTokenReconcile
            :data="selectedTokenReconcile"
            @confirm="handleOnConfirmPopoverTokenReconcile"
          />
        </div>
      </Popover>
      <div class="p-4 pb-0 bg-white">
        <div class="font-bold">ລາຍການສົ່ງແຈ້ງຕອບ (ກຳລັງດຳເນີນການ)</div>
        <Spinner01 v-if="rowStatus === 'loading'" />
        <div
          class="reconciliation-pending-list mt-6 grid sm:gap-y-14 gap-2 grid-cols-1 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-3 2xl-grid-cols-6 2xl-grid-cols-10 md:gap-x-4"
        >
          <div
            class="amazon-shadow rounded-md relative"
            v-for="(v, i) in tokenReconcileData"
            :key="i"
          >
            <ConfirmPopper :action="() => handleRemoveTokenReconcile(v)">
              <template #default="{ onConfirm }">
                <button
                  @click="onConfirm"
                  class="bg-white amazon-shadow p-1 rounded-full absolute right-0 flex -translate-y-1/2 translate-x-1/3 transition-all hover:scale-115 text-[var(--default-failed)]"
                >
                  <Icon icon="fa-solid:times" :autofocus="false" />
                </button>
              </template>
            </ConfirmPopper>

            <div
              class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/1.5 bg-white text-sm whitespace-nowrap px-1 py-0.5 border border-solid border-[#878787] rounded font-semibold"
            >
              {{ dayjs(v.created_at).format("DD/MM/YYYY HH:mm:ss") }}
            </div>
            <div
              class="p-2 text-white bg-[#206e42] font-bold rounded-md border border-solid border-white text-center reconcile-card"
            >
              <div class="underline">ລຳດັບທີ{{ ` ${i + 1}` }}</div>
              <div>
                {{
                  telecomReconcileReadableProviders[v.provider_name.toUpperCase()] ||
                  v.provider_name
                }}
              </div>
              <div
                class="truncate"
                v-ptooltip="{
                  content: v.file_name,
                }"
              >
                {{ v.file_name }}
              </div>
              <div>{{ (v.total_count || 0).toLocaleString() }} ລາຍການ</div>
              <div>{{ formatNumber(v.total_amount || 0) }} LAK</div>
            </div>
            <div
              class="absolute left-1/2 bottom-0 -translate-x-1/2 translate-y-1/1.5 flex gap-x-2 z-1"
            >
              <button
                v-ptooltip="{
                  content: 'ສົມທຽບ',
                }"
                class="bg-white p-2 rounded-full trello-shadow flex transition-all hover:scale-115"
                @click="displayTokenReconcile($event, v)"
              >
                <Icon
                  icon="carbon:compare"
                  class="transition"
                  height="none"
                  style="width: 24px; height: 24px"
                >
                </Icon>
              </button>
              <button
                v-ptooltip="{
                  content: 'Download',
                }"
                class="bg-white p-2 rounded-full trello-shadow flex z-1 transition-all hover:scale-115"
                @click="handleDownloadReconcile(v)"
              >
                <Icon
                  icon="ri:file-excel-2-fill"
                  class="transition"
                  height="none"
                  style="width: 24px; height: 24px"
                >
                </Icon>
              </button>
            </div>
          </div>
        </div>
      </div>
      <Divider />
      <div class="p-4 pb-0 bg-white w-fit">
        <div class="form">
          <DynamicForm
            :schema="telecomUploadComparedFileSchema"
            @input-change="handleFormFieldsChange"
            @submit="handleFormUploadSubmit"
            class="mt-0"
            :fieldList="[telecomProviderField.value.value, comparedFileField.value.value]"
            :dynamicFormLayoutAttrs="{
              class: `mt-0 grid md-grid-cols-1 gap-y-4 lg-grid-cols-1 md:gap-4`,
            }"
          >
            <template #btn-submit>
              <button
                label="Submit"
                type="submit"
                class="w-[200px] justify-center mt-4 p-2 flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
              >
                <template v-if="isUploading">
                  <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
                </template>
                <template v-else>
                  <Icon
                    icon="material-symbols:upload"
                    height="none"
                    :style="{ width: '20px', height: '20px' }"
                  />
                  <span class="ml-1">ອັບໂຫລດໄຟລ໌</span>
                </template>
              </button>
            </template>
          </DynamicForm>
        </div>
      </div>
    </div>
  </PreLoad>
</template>
<style>
.reconcile-card {
  background: linear-gradient(
    261deg,
    rgba(32, 110, 66, 0.9) 0%,
    rgba(62, 148, 99, 1) 50%,
    rgba(32, 110, 66, 0.9) 100%
  );
}

.filter-popper .v-popper__inner {
  overflow: unset;
}
.sort-popper .v-popper__inner {
  overflow: unset;
}

.document_file_span .file-title {
  max-width: unset;
}
.file-upload-btn {
  height: 33px;
}
</style>
