<script setup lang="tsx">
import type TokenReconcile from "~/interfaces/models/tokenReconcile.model";
import dayjs from "@/helpers/dayjs.helper";
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import type Response from "~/interfaces/models/response.model";
import { apiPath } from "~/constants/api.constant";
import type { DynamicField } from "~/types/field";
import { useRefRef } from "~/composables/useRefRef";
import DynamicForm from "~/components/form/DynamicForm.vue";
import { reconcileFileSchema } from "~/schemas/telecom.schema";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import type { PendingTelecom, TelecomReconcile } from "~/interfaces/models/telecom.model";
import Checkbox from "primevue/checkbox";
import Divider from "primevue/divider";
import _ from "lodash";

type PopoverReconcileProps = {
  data: TokenReconcile;
  onConfirm: (data: TokenReconcile) => void;
};

const props = defineProps<PopoverReconcileProps>();
const { $shopFetch } = useNuxtApp();
const operationType = ref();
const activeComparingData = ref<{
  imported_item_length: number;
  matched_items: {
    data: TelecomReconcile[];
    mark_as_successful: boolean;
    mark_as_refunded: boolean;
  };
  unmatched_items: {
    data: TelecomReconcile[];
    mark_as_successful: boolean;
    mark_as_refunded: boolean;
  };
}>();
const s = ref(true);
const isOperating = ref(false);

const { addToast } = useToast();

const comparedFileField = useRefRef<DynamicField>({
  name: "compared_file",
  type: "file2",
  label: "ເລືອກໄຟລ໌",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "ເລືອກໄຟລ໌",
    class: "h-[35px]",
  },
});

function handleFormReconcileFieldsChange(e: any) {
  if (e.isNull === undefined) {
    comparedFileField.update("value", e.value, e.name);
  } else {
  }
}

async function handleFormReconcileSubmit(e: any) {
  if (operationType.value === "compare") {
    try {
      function handleResponse(res: any) {
        if (res.status === 200) {
          addToast("Compared successfully", "success");
          activeComparingData.value = {
            imported_item_length: res.data.imported_item_length || 0,
            matched_items: {
              data: res.data.matched_items,
              mark_as_successful: false,
              mark_as_refunded: false,
            },
            unmatched_items: {
              data: res.data.unmatched_items,
              mark_as_successful: false,
              mark_as_refunded: false,
            },
          };
        } else {
          addToast(JSON.stringify(res.errors), "error");
        }
      }
      isOperating.value = true;
      const formData = new FormData();
      formData.append("token_id", props.data.token_id || "");
      formData.append("file", e.compared_file || "");
      const res = await $shopFetch<Response<any>>(apiPath.reconcile.compareCurrentReconcile, {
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
      isOperating.value = false;
    }
  }

  if (operationType.value === "confirm") {
    try {
      if (activeComparingData.value) {
        if (
          activeComparingData.value.matched_items.mark_as_successful ||
          activeComparingData.value.matched_items.mark_as_refunded
        ) {
          const eventName = activeComparingData.value.matched_items.mark_as_successful
            ? apiPath.reconcile.markAsSuccess
            : apiPath.reconcile.markAsRefund;
          const body = activeComparingData.value.matched_items.data.map((value) => ({
            provider_code: value.pvdid,
            trx_no: value.trxno,
          }));

          const res = await $shopFetch<Response<PendingTelecom>>(eventName, {
            method: "POST",
            onRefresh(res: any) {},
            onFailed(res: any) {},
            body,
          });
        }

        if (
          activeComparingData.value.unmatched_items.mark_as_successful ||
          activeComparingData.value.unmatched_items.mark_as_refunded
        ) {
          const eventName = activeComparingData.value.unmatched_items.mark_as_successful
            ? apiPath.reconcile.markAsSuccess
            : apiPath.reconcile.markAsRefund;
          const body = activeComparingData.value.unmatched_items.data.map((value) => ({
            provider_code: value.pvdid,
            trx_no: value.trxno,
          }));

          const res = await $shopFetch<Response<PendingTelecom>>(eventName, {
            method: "POST",
            onRefresh(res: any) {},
            onFailed(res: any) {},
            body,
          });
        }
      }

      function handleResponse(res: any) {
        if (res.status === 200) {
          addToast("Confirmed successfully", "success");
          props.onConfirm(props.data);
        } else {
          addToast(JSON.stringify(res.errors), "error");
        }
      }
      isOperating.value = true;
      const formData = new FormData();
      formData.append("token_id", props.data.token_id || "");
      const res = await $shopFetch<Response<any>>(apiPath.reconcile.confirmReconcile, {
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
      isOperating.value = false;
    }
  }
}

function handleDownloadReconcile(data: any) {
  const result = _.map(
    (data || []).map((v, i) => ({
      ...v,
    })),
    (obj) => _.pick(obj, ["trxno", "txtime", "cusid", "custype", "txamt", "pvdid"]),
  );
  exportTableToExcelFromJson(result, `report`, [
    ["trxno", "txtime", "cusid", "custype", "txamt", "pvdid"],
  ]);
}
</script>
<template>
  <div class="popover-token-reconcile">
    <div class="my-2">
      <template v-if="isOperating">
        <Spinner01 :loader-attributes="{ class: `!w-[30px] !h-[30px]` }" />
      </template>
      <div v-if="activeComparingData" class="text-md">
        <div class="font-bold">
          ລາຍການຈາກໄຟລ໌ທີ່ເລືອກ {{ activeComparingData.imported_item_length }} ລາຍການ
        </div>
        <table class="popover-table">
          <thead>
            <tr>
              <th class="w-[50%] !text-center">ລາຍລະອຽດ</th>
              <th class="w-[30%] !text-center">ຈຳນວນ</th>
              <th class="w-[17%] !text-center">Mark as successful</th>
              <th class="w-[17%] !text-center">Mark as refunded</th>
              <th class="w-[6%] !text-center">Download</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                <div>
                  ຕົງກັນ
                  <span class="font-bold">{{ activeComparingData.matched_items.data.length }}</span>
                  ລາຍການ
                </div>
              </td>
              <td class="!text-right">
                <div>
                  <span class="font-bold"
                    >{{
                      formatNumber(
                        activeComparingData.matched_items.data.reduce(
                          (total, item) => total + item.txamt,
                          0,
                        ),
                      )
                    }}
                    LAK</span
                  >
                </div>
              </td>
              <td class="!text-center mas">
                <Checkbox
                  variant="filled"
                  v-if="activeComparingData.matched_items.data.length > 0"
                  binary
                  v-model="activeComparingData.matched_items.mark_as_successful"
                  @change="(e : any) => {
                    if(activeComparingData){
                      if(e.target.checked){
                        activeComparingData.matched_items.mark_as_refunded = false;
                      }
                    }
                  }
                  "
                />
              </td>
              <td class="!text-center mar">
                <Checkbox
                  variant="filled"
                  binary
                  v-if="activeComparingData.matched_items.data.length > 0"
                  v-model="activeComparingData.matched_items.mark_as_refunded"
                  @change="(e : any) => {
                    if(activeComparingData){
                      if(e.target.checked){
                        activeComparingData.matched_items.mark_as_successful = false;
                      }
                    }
                  }
                  "
                />
              </td>
              <td class="!text-center">
                <div class="w-full flex justify-center">
                  <button
                    v-if="activeComparingData.matched_items.data.length > 0"
                    class="p-1 rounded-full flex transition-all hover:scale-115"
                    @click="handleDownloadReconcile(activeComparingData.matched_items.data)"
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
              </td>
            </tr>
            <tr>
              <td>
                <div>
                  ບໍ່ຕົງກັນ
                  <span class="font-bold">{{
                    activeComparingData.unmatched_items.data.length
                  }}</span>
                  ລາຍການ
                </div>
              </td>
              <td class="!text-right">
                <div>
                  <span class="font-bold"
                    >{{
                      formatNumber(
                        activeComparingData.unmatched_items.data.reduce(
                          (total, item) => total + item.txamt,
                          0,
                        ),
                      )
                    }}
                    LAK</span
                  >
                </div>
              </td>
              <td class="!text-center mas">
                <Checkbox
                  variant="filled"
                  v-if="activeComparingData.unmatched_items.data.length > 0"
                  binary
                  v-model="activeComparingData.unmatched_items.mark_as_successful"
                  @change="(e : any) => {
                    if(activeComparingData){
                      if(e.target.checked){
                        activeComparingData.unmatched_items.mark_as_refunded = false;
                      }
                    }
                  }
                  "
                />
              </td>
              <td class="!text-center mar">
                <Checkbox
                  variant="filled"
                  v-if="activeComparingData.unmatched_items.data.length > 0"
                  binary
                  v-model="activeComparingData.unmatched_items.mark_as_refunded"
                  @change="(e : any) => {
                    if(activeComparingData){
                      if(e.target.checked){
                        activeComparingData.unmatched_items.mark_as_successful = false;
                      }
                    }
                  }
                  "
                />
              </td>
              <td class="!text-center">
                <div class="w-full flex justify-center">
                  <button
                    v-if="activeComparingData.unmatched_items.data.length > 0"
                    class="p-1 rounded-full flex transition-all hover:scale-115"
                    @click="handleDownloadReconcile(activeComparingData.unmatched_items.data)"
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
              </td>
            </tr>
          </tbody>
        </table>

        <Divider />
      </div>
    </div>
    <DynamicForm
      :schema="reconcileFileSchema"
      @input-change="handleFormReconcileFieldsChange"
      @submit="handleFormReconcileSubmit"
      class="mt-0"
      :fieldList="[comparedFileField.value.value]"
      :dynamicFormLayoutAttrs="{
        class: `mt-0 grid md-grid-cols-1 gap-y-4 lg-grid-cols-1 md:gap-4`,
      }"
    >
      <template #btn-submit>
        <div class="flex gap-x-2 mt-4">
          <button
            @click="operationType = 'compare'"
            label="Submit"
            type="submit"
            class="w-full justify-center p-2 flex text-sm text-white bg-[var(--default-warning)] rounded transition-all opacity-90 hover:opacity-100"
          >
            <Icon
              icon="tabler:zoom-check"
              height="none"
              :style="{ width: '20px', height: '20px' }"
            />
            <span class="ml-1">ກວດ</span>
          </button>
          <button
            v-if="
              activeComparingData?.matched_items.mark_as_refunded ||
              activeComparingData?.matched_items.mark_as_successful ||
              activeComparingData?.unmatched_items.mark_as_refunded ||
              activeComparingData?.unmatched_items.mark_as_successful
            "
            @click="operationType = 'confirm'"
            label="Submit"
            type="submit"
            class="w-full justify-center p-2 flex text-sm text-white bg-[var(--default-success)] rounded transition-all opacity-90 hover:opacity-100"
          >
            <Icon
              icon="line-md:circle-to-confirm-circle-transition"
              height="none"
              :style="{ width: '20px', height: '20px' }"
            />
            <span class="ml-1">ຢືນຢັນ</span>
          </button>
        </div>
      </template>
    </DynamicForm>
  </div>
</template>
<style>
.popover-table {
  width: 100%;
  border-collapse: collapse;
  margin-top: 1rem;
}

.popover-table th {
  font-weight: bold;
}

.popover-table th,
.popover-table td {
  padding: 6px;
  vertical-align: middle;
  text-align: left;
  border: 1px solid #ddd;
}

.popover-table .mar .p-checkbox-checked.p-variant-filled .p-checkbox-box {
  border-color: var(--default-failed);
  background-color: var(--default-failed);
}

.popover-table .mar .p-checkbox-checked.p-variant-filled:hover .p-checkbox-box {
  border-color: var(--default-failed);
  background-color: var(--default-failed) !important;
}

.popover-table .mas .p-checkbox-checked.p-variant-filled .p-checkbox-box {
  border-color: var(--default-success);
  background-color: var(--default-success);
}

.popover-table .mas .p-checkbox-checked.p-variant-filled:hover .p-checkbox-box {
  border-color: var(--default-success);
  background-color: var(--default-success) !important;
}
</style>
