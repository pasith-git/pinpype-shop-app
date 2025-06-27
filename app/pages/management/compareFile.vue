<script setup lang="tsx">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import { useToast } from "@/lib/toast/useToast";
import type { DynamicField } from "@/types/field";
import { storeToRefs } from "pinia";
import Divider from "primevue/divider";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import type Response from "~/interfaces/models/response.model";
import {
  telecomComparedProviders,
  telecomProviders,
  type TelecomComparedFile,
  type TelecomComparedFileFile,
} from "~/interfaces/models/telecom.model";
import {
  telecomComparedFileDailySchema,
  telecomComparedFileFileDailySchema,
} from "~/schemas/telecom.schema";
import { usePreAuthStore } from "~/store/preAuth";
import { generateBreadcrumb } from "~/utils/feature";
import TelecomComparingMatchingDaily from "../telecom/telecomComparingMatchingDaily.vue";
import TelecomImportedDaily from "../telecom/telecomImportedDaily.vue";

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

const telecomProviderCheckingField = useRefRef<DynamicField>({
  name: "telecom_provider",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: telecomProviders,
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

const telecomDateCheckingField = useRefRef<DynamicField>({
  name: "telecom_date",
  type: "date",
  label: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
  value: null,
  disableErrorMessage: true,
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    dateFormat: "dd/mm/yy",
    selectionMode: "range",
    placeholder: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
    class: "h-[35px]",
  },
});

const telecomProviderComparingField = useRefRef<DynamicField>({
  name: "telecom_provider",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: telecomComparedProviders,
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

const comparedFileComparingField = useRefRef<DynamicField>({
  name: "compared_file",
  type: "file2",
  label: "ເລືອກຟາຍສົມທຽບ",
  value: "",
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກຟາຍສົມທຽບ",
  },
});

const telecomDateComparingField = useRefRef<DynamicField>({
  name: "telecom_date",
  type: "date",
  label: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
  value: null,
  disableErrorMessage: true,
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    dateFormat: "dd/mm/yy",
    selectionMode: "range",
    placeholder: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
    class: "h-[35px]",
  },
});

const telecomProviderField = useRefRef<DynamicField>({
  name: "telecom_provider",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: telecomProviders,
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

const telecom1ProviderComparingFileField = useRefRef<DynamicField>({
  name: "telecom_provider_file_1",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ (1)",
  value: "",
  options: telecomComparedProviders,
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

const compared1FileComparingFileField = useRefRef<DynamicField>({
  name: "compared_file_file_1",
  type: "file2",
  label: "ເລືອກຟາຍສົມທຽບ (1)",
  value: "",
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກຟາຍສົມທຽບ",
  },
});

const telecom2ProviderComparingFileField = useRefRef<DynamicField>({
  name: "telecom_provider_file_2",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ (2)",
  value: "",
  options: telecomComparedProviders,
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

const compared2FileComparingFileField = useRefRef<DynamicField>({
  name: "compared_file_file_2",
  type: "file2",
  label: "ເລືອກຟາຍສົມທຽບ (2)",
  value: "",
  fieldControllerAttributes: {
    class: "!w-[300px]",
  },
  inputAttributes: {
    placeholder: "ເລືອກຟາຍສົມທຽບ",
  },
});

function handleFormCheckingDailyFieldsChange(e: any) {
  if (e.isNull === undefined) {
    telecomProviderCheckingField.update("value", e.value, e.name);
    telecomDateCheckingField.update("value", e.value, e.name);
  } else {
  }
}

async function handleFormCheckingDailyUploadSubmit(e: any) {
  addToast("ກຳລັງທຳການດຶງຂໍ້ມູນ", "success");
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        dialyData.value = res.data;
        addToast("ດຶງຂໍ້ມູນສຳເລັດ", "success");
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }
    isChecking.value = true;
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
    const resCheckingFiles = await $ppFetch<Response<any>>(
      apiPath.reconcile.check + `?partner_name=${e.telecom_provider?.id}`,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "POST",
        /* body: {
          start_date: telecomDate[0],
          end_date: telecomDate[1],
        }, */
      },
    );
    handleResponse(resCheckingFiles);
  } finally {
    isChecking.value = false;
  }
}

function handleFormComparingFileDailyFieldsChange(e: any) {
  if (e.isNull === undefined) {
    telecom1ProviderComparingFileField.update("value", e.value, e.name);
    compared1FileComparingFileField.update("value", e.value, e.name);
    telecom2ProviderComparingFileField.update("value", e.value, e.name);
    compared2FileComparingFileField.update("value", e.value, e.name);
  } else {
  }
}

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

function handleFormComparingDailyFieldsChange(e: any) {
  if (e.isNull === undefined) {
    telecomProviderComparingField.update("value", e.value, e.name);
    comparedFileComparingField.update("value", e.value, e.name);
    telecomDateComparingField.update("value", e.value, e.name);
  } else {
  }
}

async function handleFormComparingDailyUploadSubmit(e: any) {
  addToast("ເລີ່ມການສົມທຽບຂໍ້ມູນ", "success");
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        comparedFileData.value = res.data;
        addToast("ສົມທຽບຂໍ້ມູນສຳເລັດ", "success");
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
    const telecomDate =
      e.telecom_date && e.telecom_date.length === 2
        ? [
            dayjs(e.telecom_date[0]).utc(true).format("YYYY-MM-DD"),
            dayjs(e.telecom_date[1]).utc(true).format("YYYY-MM-DD"),
          ]
        : "";
    const formData = new FormData();
    formData.append("provider", e.telecom_provider?.id || "");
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
    { name: "ສົມທຽບໄຟລ໌", url: "/management/compare-files" },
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
      <!-- <div class="p-4 pb-0 bg-white w-fit">
        <div class="font-bold">
          ດຶງຂໍ້ມູນລາຍການທີ່ບໍ່ດຸ່ນດ່ຽງປະຈຳວັນທີ
          <span class="text-red-500">{{ dayjs().format("DD/MM/YYYY") }}</span>
        </div>
        <div class="form mt-2">
          <DynamicForm
            :schema="telecomCheckingDailySchema"
            @input-change="handleFormCheckingDailyFieldsChange"
            @submit="handleFormCheckingDailyUploadSubmit"
            class="mt-0"
            :fieldList="[telecomProviderCheckingField.value.value]"
            :dynamicFormLayoutAttrs="{
              class: `mt-0 grid grid-1 md-grid-cols-2 lg-grid-cols-3 gap-y-4 md:gap-4`,
            }"
          >
            <template #btn-submit>
              <button
                label="Submit"
                type="submit"
                class="w-[150px] justify-center mt-4 p-2 flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
              >
                <span>ດຶງຂໍ້ມູນ</span>
              </button>
            </template>
          </DynamicForm>
        </div>
      </div> -->
      <div class="p-4 pb-0 bg-white">
        <div class="font-bold">ສົມທຽບ 2 ໄຟລ໌</div>
        <div class="form mt-2 w-fit">
          <DynamicForm
            :schema="telecomComparedFileFileDailySchema"
            @input-change="handleFormComparingFileDailyFieldsChange"
            @submit="handleFormComparingFileDailyUploadSubmit"
            class="mt-0"
            :fieldList="[
              telecom1ProviderComparingFileField.value.value,
              compared1FileComparingFileField.value.value,
              telecom2ProviderComparingFileField.value.value,
              compared2FileComparingFileField.value.value,
            ]"
            :dynamicFormLayoutAttrs="{
              class: `mt-0 grid md-grid-cols-1 lg-grid-cols-2 xl-grid-cols-4 gap-y-4 md:gap-4`,
            }"
          >
            <template #btn-submit>
              <button
                label="Submit"
                type="submit"
                class="w-[150px] justify-center mt-4 p-2 flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
              >
                <!-- <template v-if="isComparing">
                  <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
                </template> -->
                <span>ສົມທຽບໄຟລ໌</span>
              </button>
            </template>
          </DynamicForm>
        </div>
        <div class="flex flex-col mt-3" v-if="comparedFileFileData">
          <!-- <div class="text-xl text-[#4c5c79]">
            ລາຍການເຄື່ອນໄຫວລະຫວ່າງວັນທີ
            <span class="font-bold">{{
              dayjs(telecomDateComparingField.value.value.value?.[0]).utc(true).format("DD/MM/YYYY")
            }}</span>
            ຫາ
            <span class="font-bold">{{
              dayjs(telecomDateComparingField.value.value.value?.[1]).utc(true).format("DD/MM/YYYY")
            }}</span>
          </div> -->
          <Divider />
          <div class="text-xl text-[#4c5c79]">
            ລາຍການທີ່ບໍ່ຕົງກັນ
            <span class="font-bold">{{
              comparedFileFileData?.mismatches?.length?.toLocaleString() || 0
            }}</span>
            ລາຍການ
          </div>
          <TelecomImportedDaily :data="comparedFileFileData?.mismatches || []" />
        </div>
      </div>
      <Divider />
      <div class="p-4 pb-0 bg-white">
        <div class="font-bold">ສົມທຽບລາຍການປະຈຳວັນ</div>
        <div class="form mt-2 w-fit">
          <DynamicForm
            :schema="telecomComparedFileDailySchema"
            @input-change="handleFormComparingDailyFieldsChange"
            @submit="handleFormComparingDailyUploadSubmit"
            class="mt-0"
            :fieldList="[
              telecomProviderComparingField.value.value,
              comparedFileComparingField.value.value,
            ]"
            :dynamicFormLayoutAttrs="{
              class: `mt-0 grid md-grid-cols-1 lg-grid-cols-2 xl-grid-cols-3 gap-y-4 md:gap-4`,
            }"
          >
            <template #btn-submit>
              <button
                label="Submit"
                type="submit"
                class="w-[150px] justify-center mt-4 p-2 flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
              >
                <!-- <template v-if="isComparing">
                  <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
                </template> -->
                <span>ສົມທຽບຂໍ້ມູນ</span>
              </button>
            </template>
          </DynamicForm>
        </div>
        <div class="flex flex-col mt-3" v-if="comparedFileData">
          <div class="text-xl underline">
            ຜູ້ໃຫ້ບໍລິການ
            <span class="font-bold">{{
              telecomProviderComparingField.value.value.value?.name
            }}</span>
          </div>
          <!-- <div class="text-xl text-[#4c5c79]">
            ລາຍການເຄື່ອນໄຫວລະຫວ່າງວັນທີ
            <span class="font-bold">{{
              dayjs(telecomDateComparingField.value.value.value?.[0]).utc(true).format("DD/MM/YYYY")
            }}</span>
            ຫາ
            <span class="font-bold">{{
              dayjs(telecomDateComparingField.value.value.value?.[1]).utc(true).format("DD/MM/YYYY")
            }}</span>
          </div> -->
          <Divider />
          <div class="text-xl text-[#4c5c79]">
            ລາຍການທີ່ອັບໂຫລດມາ
            <span class="font-bold">{{
              comparedFileData.telecom_partner_reconcile_length.toLocaleString()
            }}</span>
            ລາຍການ
          </div>
          <template
            v-for="(telecom_imported_items, i) in comparedFileData.telecom_imported_items"
            :key="i"
          >
            <TelecomImportedDaily :data="telecom_imported_items" />
          </template>
          <div class="text-xl text-[#4c5c79] my-2">
            ລາຍການທີ່ຕົງກັນ ແລະ ບໍ່ດຸ່ນດ່ຽງ
            <span class="font-bold">{{
              comparedFileData.telecom_mismatch_length.toLocaleString()
            }}</span>
            ລາຍການ
          </div>
          <TelecomComparingMatchingDaily :data="comparedFileData.telecom_mismatch_items" />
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
