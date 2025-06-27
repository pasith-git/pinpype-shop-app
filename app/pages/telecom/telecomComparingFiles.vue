<script setup lang="tsx">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import { useToast } from "@/lib/toast/useToast";
import type { DynamicField } from "@/types/field";
import { Icon } from "@iconify/vue";
import { storeToRefs } from "pinia";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import type Response from "~/interfaces/models/response.model";
import {
  telecomComparedProviders,
  telecomProviders,
  telecomUploadedProviders,
  type TelecomComparedFile,
  type TelecomComparedFileFile,
} from "~/interfaces/models/telecom.model";
import { telecomUploadComparedFileSchema } from "~/schemas/telecom.schema";
import { usePreAuthStore } from "~/store/preAuth";
import { generateBreadcrumb } from "~/utils/feature";

const comparedFileData = ref<TelecomComparedFile | null>(null);
const comparedFileFileData = ref<TelecomComparedFileFile | null>(null);
const dialyData = ref<TelecomComparedFile | null>(null);

const preAuthStore = usePreAuthStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $bpFetch, $bprcFetch, $bptlcFetch } = useNuxtApp();

const { $ppFetch } = useNuxtApp();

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
  limit: 25,
  filter_equal_by_status: "ALL",
});

const rowStatus = ref<RowStatus>("idle");

const totalCountMenus = ref("");

const telecomProviderField = useRefRef<DynamicField>({
  name: "telecom_provider",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: telecomUploadedProviders,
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
  label: "ເລືອກຟາຍສົມທຽບ",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full !max-w-[600px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກຟາຍສົມທຽບ",
    class: "h-[35px]",
  },
});

function handleFormCheckingDailyFieldsChange(e: any) {}

async function handleFormCheckingDailyUploadSubmit(e: any) {}

function handleFormComparingFileDailyFieldsChange(e: any) {}

async function handleFormComparingFileDailyUploadSubmit(e: any) {
  addToast("ເລີ່ມການສົມທຽບໄຟລ໌", "success");
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        comparedFileFileData.value = res.data;
        addToast("ສົມທຽບໄຟລ໌ສຳເລັດ", "success");
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isComparingFile.value = true;
    const formData = new FormData();
    formData.append("file_1", e.compared_file_file_1 || "");
    formData.append("file_2", e.compared_file_file_2 || "");
    const resImportFiles = await $ppFetch<Response<any>>(
      apiPath.reconcile.compareTwoFile +
        `?partner_name_1=${e.telecom_provider_file_1?.id}&partner_name_2=${e.telecom_provider_file_2?.id}`,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "POST",
        body: formData,
      },
    );
    handleResponse(resImportFiles);
  } finally {
    isComparingFile.value = false;
  }
}

function handleFormComparingDailyFieldsChange(e: any) {}

async function handleFormComparingDailyUploadSubmit(e: any) {
  addToast("ເລີ່ມການສົມທຽບຂໍ້ມູນ", "success");
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        comparedFileData.value = res.data;
        addToast("ສົມທຽບໄຟລ໌ສຳເລັດ", "success");
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isComparing.value = true;
    const telecomDate =
      e.telecom_date && e.telecom_date.length === 2
        ? [
            dayjs(e.telecom_date[0])
              .utc(true)
              .set("hour", 0)
              .set("minute", 0)
              .set("second", 0)
              .format("YYYY-MM-DD HH:mm:ss"),
            dayjs(e.telecom_date[1])
              .utc(true)
              .set("hour", 23)
              .set("minute", 59)
              .set("second", 59)
              .format("YYYY-MM-DD HH:mm:ss"),
          ]
        : "";
    const formData = new FormData();
    formData.append("file", e.compared_file || "");
    const resImportFiles = await $ppFetch<Response<any>>(
      apiPath.reconcile.compare + `?partner_name=${e.telecom_provider?.id}`,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "POST",
        body: formData,
      },
    );
    handleResponse(resImportFiles);
  } finally {
    isComparing.value = false;
  }
}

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
        addToast("ອັບໂຫລດໄຟລ໌ສຳເລັດ", "success");
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isUploading.value = true;
    const formData = new FormData();

    let pvdid = e.telecom_provider?.id || "";
    if (pvdid == "LTC") pvdid = "LAOTEL";

    formData.append("provider", pvdid);
    formData.append("file", e.compared_file || "");
    const res = await $ppFetch<Response<any>>(apiPath.reconcile.importFiles, {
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

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ອັບໂຫລດຟາຍສົມທຽບ", url: "/telecom-comparing-files" },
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
                class="w-[150px] justify-center mt-4 p-2 flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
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
                  <span class="ml-1">ອັບໂຫລດໄຟລ໌ຂໍ້ມູນ</span>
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
