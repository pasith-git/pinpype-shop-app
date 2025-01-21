<script setup lang="tsx">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath, apiTelecomUrl } from "@/constants/api.constant";
import dayjs from "@/helpers/dayjs.helper";
import { useToast } from "@/lib/toast/useToast";
import type { DynamicField } from "@/types/field";
import { Icon } from "@iconify/vue";
import { ofetch } from "ofetch";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import PreLoad from "~/components/PreLoad.vue";
import { useRefRef } from "~/composables/useRefRef";
import { modificationDocumentStatus } from "~/interfaces/models/modificationDocument.model";
import type Response from "~/interfaces/models/response.model";
import { telecomStatus, telecomType } from "~/interfaces/models/telecom.model";
import { telecomSummaryDownloadSchema } from "~/schemas/telecom.schema";
import { usePreAuthStore } from "~/store/preAuth";
import { generateBreadcrumb } from "~/utils/feature";
import { downloadFile } from "~/utils/file";

const preAuthStore = usePreAuthStore();

const preAuth = storeToRefs(preAuthStore);

const { addToast } = useToast();

const { $bpFetch, $bprcFetch, $bptlcFetch } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);
const isDownloading = ref(false);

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

const { data: telecomProviderSelectors, refresh: refreshTelecomProviderSelectors } = useAsyncData(
  `baseTelecomProviderSelectors`,
  () =>
    $bprcFetch<string>(apiPath.telecom.provider, {
      ignoreResponseError: true,
      method: "post",
      body: {
        providerGroup: "TELECOM",
      },
      onRefresh() {
        refreshTelecomProviderSelectors();
      },
    }),
);

const {
  value: telecomProviderField,
  update: updateTelecomProviderField,
  reset: resetTelecomProviderField,
} = useRefRef<DynamicField>({
  name: "telecom_provider",
  type: "selector",
  label: "ຜູ້ໃຫ້ບໍລິການ",
  value: "",
  options: [],
  inputAttributes: {
    placeholder: "ເລືອກ",
    label: "name",
    class: "h-[35px]",
  },
});

const {
  value: telecomDateField,
  update: updateTelecomDateField,
  reset: resetTelecomDateField,
} = useRefRef<DynamicField>({
  name: "telecom_date",
  type: "date",
  label: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
  value: "",
  options: modificationDocumentStatus,
  inputAttributes: {
    selectionMode: "range",
    placeholder: "ລະຫວ່າງວັນທີ ຫາ ວັນທີ",
    class: "h-[35px]",
  },
});

const {
  value: telecomTypeField,
  update: updateTelecomTypeField,
  reset: resetTelecomTypeField,
} = useRefRef<DynamicField>({
  name: "telecom_type",
  type: "radio",
  label: "ເລືອກປະເພດລາຍການ",
  value: "",
  options: telecomType,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    selectionMode: "range",
    placeholder: "ເລືອກປະເພດລາຍການ",
  },
});

const {
  value: telecomStatusField,
  update: updateTelecomStatusField,
  reset: resetTelecomStatusField,
} = useRefRef<DynamicField>({
  name: "telecom_status",
  type: "radio",
  label: "ເລືອກສະຖານະລາຍການ",
  value: "",
  options: telecomStatus,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    selectionMode: "range",
    placeholder: "ເລືອກສະຖານະລາຍການ",
  },
});

function handleFormFieldsChange(e: any) {
  updateTelecomProviderField("value", e.value, e.name);
  updateTelecomDateField("value", e.value, e.name);
  updateTelecomTypeField("value", e.value, e.name);
  updateTelecomStatusField("value", e.value, e.name);
}

async function handleFormDownloadSubmit(e: any) {
  isDownloading.value = true;
  try {
    const telecomDate =
      e.telecom_date && e.telecom_date.length === 2
        ? [
            dayjs.utc(e.telecom_date[0]).tz().second(0).format("YYYY-DD-MM"),
            dayjs.utc(e.telecom_date[1]).tz().second(59).format("YYYY-DD-MM"),
          ]
        : [];
    const providerCode = (e.telecom_provider.id as string).toUpperCase();

    const response = await ofetch.raw(apiTelecomUrl + apiPath.telecom.download, {
      method: "GET",
      query: {
        provider_code: providerCode,
        type: e.telecom_type,
        status: e.telecom_status,
        fdate: telecomDate[0],
        tdate: telecomDate[1],
      },
    });

    console.log(response.headers.get("content-length"));

    const res = await $bptlcFetch<Response<any>>(apiPath.telecom.download, {
      method: "GET",
      query: {
        provider_code: providerCode,
        type: e.telecom_type,
        status: e.telecom_status,
        fdate: telecomDate[0],
        tdate: telecomDate[1],
      },
      onResponse(c: any) {
        const filename = `${providerCode}_${e.telecom_status}_${telecomDate[0]}_${telecomDate[1]}`;
        downloadFile(c.response._data, { type: c.response._data.type, filename });
        addToast(JSON.stringify(`Downloaded file ${filename} successfully`), "success");
      },
      onResponseError(e: any) {
        addToast(JSON.stringify(e.response._data.error || "Error"), "error");
      },
    });
  } catch (e) {
    addToast(JSON.stringify(e), "error");
  } finally {
    isDownloading.value = false;
  }
}

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ສະຫລຸບຍອດລວມໂທລະຄົມ", url: "/telecom-summary" },
  ]),
);

watch(
  telecomProviderSelectors,
  () => {
    let result = [];
    try {
      result = JSON.parse(telecomProviderSelectors.value || "").map((v: any) => {
        return {
          id: v.typeCode,
          name: v.providerName,
        };
      });
      updateTelecomProviderField("options", result);
    } catch (e) {
      result = [];
    }
  },
  {
    immediate: true,
  },
);
</script>

<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <div
      class="telecom-summary rounded-md border border-solid border-[#d8d8d8] overflow-auto grid h-full"
    >
      <div class="p-4 pb-0 bg-white w-fit">
        <div class="form">
          <DynamicForm
            :schema="telecomSummaryDownloadSchema"
            @input-change="handleFormFieldsChange"
            @submit="handleFormDownloadSubmit"
            class="mt-0"
            :fieldList="[
              telecomProviderField,
              telecomDateField,
              telecomTypeField,
              telecomStatusField,
            ]"
            :dynamicFormLayoutAttrs="{
              class: `mt-0 grid md-grid-cols-2 gap-y-4 lg-grid-cols-2 md:gap-4`,
            }"
          >
            <template #btn-submit>
              <button
                label="Submit"
                type="submit"
                class="w-[120px] justify-center mt-4 p-2 flex text-sm text-white bg-[var(--default-bp-main-color)] rounded transition-all opacity-90 hover:opacity-100"
              >
                <template v-if="isDownloading">
                  <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
                </template>
                <template v-else>
                  <Icon
                    icon="material-symbols:download"
                    height="none"
                    :style="{ width: '20px', height: '20px' }"
                  />
                  <span class="ml-1">Download</span>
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
</style>
