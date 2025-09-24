<script setup lang="tsx">
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import dayjs from "dayjs";
import { apiPath } from "~/constants/api.constant";
import type Response from "~/interfaces/models/response.model";
import { type CartItem } from "~/store/cart";
import { useFeatureStore } from "~/store/feature";

type BillPaperProps = {
  orderRef: string;
  data: { [key: number]: CartItem };
  totalItems: number;
  totalPrice: number;
  paidAmount: number;
};

const { $shopFetch } = useNuxtApp();

const { addToast } = useToast();

const props = defineProps<BillPaperProps>();

const featureStore = useFeatureStore();
const feature = storeToRefs(featureStore);
const pdfGenerator = usePdfGenerator();

const currentTime = ref<string>(dayjs().format("MM/DD/YYYY hh:mm A"));

let intervalId: ReturnType<typeof setInterval>;

const updateTime = (): void => {
  currentTime.value = dayjs().format("MM/DD/YYYY hh:mm A");
};

onMounted(() => {
  intervalId = setInterval(updateTime, 1000);
});

onBeforeUnmount(() => {
  clearInterval(intervalId);
});

const totalPriceWithVat = computed(() => {
  return props.totalPrice + props.totalPrice * feature.laoVat.value;
});

async function printBill() {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        const contentDisposition = res.headers.get("Content-Disposition") || "";
        const match = contentDisposition.match(/filename="?(.+)"?/);
        const filename = match ? match[1] : "receipt.pdf";

        const url = URL.createObjectURL(res._data);
        const link = document.createElement("a");
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    const res = await $shopFetch<Response<any>>(
      apiPath.bill.print,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "POST",
        body: {
          currentTime: currentTime.value,
          ...props,
        },
      },
      true,
    );

    handleResponse(res);
  } catch (e) {
    console.log(e);
  } finally {
  }
}
</script>
<template>
  <div class="w-full flex justify-center">
    <div class="bill-paper px-4 py-3 trello-shadow w-fit relative" id="bill-paper">
      <button
        @click="printBill"
        class="hover:scale-150 transition-all bg-red-500 p-2 flex trello-shadow border border-solid border-white rounded-full items-center justify-center text-white absolute left-[50%] bottom-15 -translate-x-1/2 -translate-y-1/2"
      >
        <Icon
          icon="fa:file-pdf-o"
          class="text-white"
          height="none"
          :style="{ width: '20px', height: '20px' }"
        />
      </button>
      <div id="bill-content" class="px-3 py-2">
        <div class="header">
          <div class="title flex flex-col justify-center items-center">
            <span class="font-bold tracking-[3px]">*******************************</span>
            <span class="font-extrabold text-2xl">RECEIPT</span>
            <span class="font-bold tracking-[3px]">*******************************</span>
          </div>
        </div>
        <div class="body mt-1">
          <div class="flex justify-between">
            <span class="font-bold">Pinpype</span>
            <span>{{ currentTime }}</span>
          </div>
          <div class="flex justify-between mt-0.5">
            <span>Tel:</span>
            <span>20 56242598</span>
          </div>
          <div class="flex justify-between mt-0.5">
            <span>Ref:</span>
            <span class="font-bold">{{ props.orderRef }}</span>
          </div>
          <div class="divider w-full border-t border-solid border-black my-3 opacity-80"></div>
          <table>
            <thead>
              <tr class="border-b border-solid">
                <th class="no text-center w-[10%]">No.</th>
                <th class="text-left w-[50%]">Name</th>
                <th class="text-center w-[10%]">QTY</th>
                <th class="text-right w-auto">Price</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="(v, i) in Object.keys(props.data)" :key="i">
                <tr
                  :class="{
                    'details first': i === 0,
                    'details last': i === Object.values(props.data).length - 1,
                  }"
                >
                  <td class="text-center">{{ i + 1 }}</td>
                  <td class="text-left">
                    <span class="truncate">{{
                      props.data[parseInt(v)]?.base.base_product.name
                    }}</span>
                  </td>
                  <td class="text-center font-bold">
                    {{ props.data[parseInt(v)]?.quantity.toLocaleString() }}
                  </td>
                  <td class="text-right">
                    {{
                      (
                        (props.data[parseInt(v)]?.base.price || 0) *
                        (props.data[parseInt(v)]?.quantity || 0)
                      ).toLocaleString()
                    }}
                  </td>
                </tr>
                <tr
                  v-for="([etk, et], ei) in Object.entries(
                    props.data[parseInt(v)]?.data_extra_options || {},
                  )"
                  :key="i"
                  class="text-sm"
                  :class="{
                    'details first': ei === 0,
                    'details last':
                      ei ===
                      Object.entries(props.data[parseInt(v)]?.data_extra_options || {}).length - 1,
                  }"
                >
                  <td class="text-center !pt-0">{{ i + 1 }}.{{ ei + 1 }}</td>
                  <td class="text-left !pt-0">
                    <span class="truncate">{{ et.name }} (extra)</span>
                  </td>
                  <td class="text-center !pt-0">
                    x{{
                      (
                        (et.quantity || 0) * (props.data[parseInt(v)]?.quantity || 0)
                      )?.toLocaleString()
                    }}
                  </td>
                  <td class="text-right !pt-0">
                    {{
                      (
                        (et.price || 0) *
                        (et.quantity || 0) *
                        (props.data[parseInt(v)]?.quantity || 0)
                      ).toLocaleString()
                    }}
                  </td>
                </tr>
              </template>

              <tr class="border-t border-dashed dv">
                <td class="text-left" colspan="2">Sub Total</td>
                <td class="text-center font-bold">{{ props.totalItems }}</td>
                <td class="text-right">
                  {{ feature.currencySymbol }} {{ props.totalPrice.toLocaleString() }}
                </td>
              </tr>

              <!--   <tr>
                <td class="text-left" colspan="3">Vat ({{ feature.laoVat.value * 100 }} %)</td>
                <td class="text-right">
                  {{ feature.currencySymbol.value }}
                  {{ (props.totalPrice * feature.laoVat.value).toLocaleString() }}
                </td>
              </tr> -->

              <tr>
                <td class="text-left font-bold" colspan="3">Total</td>
                <td class="text-right font-bold">
                  {{ feature.currencySymbol }} {{ totalPriceWithVat.toLocaleString() }}
                </td>
              </tr>

              <tr>
                <td class="text-left" colspan="3">Paid amount</td>
                <td class="text-right">{{ props.paidAmount.toLocaleString() }}</td>
              </tr>
              <tr>
                <td class="text-left" colspan="3">Change</td>
                <td class="text-right">
                  {{ feature.currencySymbol }}
                  {{ (props.paidAmount - totalPriceWithVat).toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <div class="footer">
          <div
            class="divider w-full border-t border-dashed border-black my-[10px] opacity-80"
          ></div>
          <div class="ty text-center text-[1.8rem] font-extrabold">Thank you !!!</div>
        </div>
      </div>
    </div>
  </div>
</template>
<style>
.bill-paper table th,
td {
  padding: 2px 4px;
}

.bill-paper table th {
  font-weight: 700;
  padding-bottom: 10px;
}

.bill-paper table tbody tr.details.first td {
  padding-top: 10px;
}

.bill-paper table tbody tr.details.last td {
  padding-bottom: 10px;
}

.bill-paper table tbody tr.dv td {
  padding-top: 10px;
}
</style>
