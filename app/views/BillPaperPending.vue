<script setup lang="tsx">
import { Icon } from "@iconify/vue";
import { apiPath } from "~/constants/api.constant";
import type { Order } from "~/interfaces/models/order.model";
import type Response from "~/interfaces/models/response.model";
import { useFeatureStore } from "~/store/feature";
import { useToast } from "@/lib/toast/useToast";
import dayjs from "@/helpers/dayjs.helper";
import { dateStr } from "~/constants/feature.constant";

type BillPaperProps = {
  data: Order;
};

const props = defineProps<BillPaperProps>();

const featureStore = useFeatureStore();
const feature = storeToRefs(featureStore);
const pdfGenerator = usePdfGenerator();

const { $shopFetch } = useNuxtApp();

const { addToast } = useToast();

const totalPriceWithoutVat = computed(() => {
  return props.data.order_items.reduce((sum, item) => {
    const baseTotal = item.price * item.quantity;

    const extrasTotal = (item.order_item_extra_options ?? []).reduce(
      (extraSum, extra) => extraSum + extra.price * extra.quantity,
      0,
    );

    return sum + baseTotal + extrasTotal * item.quantity;
  }, 0);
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
      apiPath.bill.prevPrint,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "POST",
        body: {
          currentTime: dayjs(props.data.created_at, dateStr.mariadbDateTime).format(
            "MM/DD/YYYY hh:mm A",
          ),
          orderRef: props.data.order_id,
          paidAmount: props.data.received_amount || 0,
          totalItems: props.data.order_items.reduce((sum, item) => sum + item.quantity, 0),
          totalPrice: props.data.total_amount,
          data: props.data.order_items,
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
            <span>{{
              dayjs(data.created_at, dateStr.mariadbDateTime).format("MM/DD/YYYY hh:mm A")
            }}</span>
          </div>
          <div class="flex justify-between mt-0.5">
            <span>Tel:</span>
            <span>20 56242598</span>
          </div>
          <div class="flex justify-between mt-0.5">
            <span>Ref:</span>
            <span class="font-bold">{{ props.data.order_id }}</span>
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
              <template v-for="(v, i) in props.data.order_items" :key="i">
                <tr
                  :class="{
                    'details first': i === 0,
                    'details last': i === props.data.order_items.length - 1,
                  }"
                >
                  <td class="text-center">{{ i + 1 }}</td>
                  <td class="text-left">
                    <span class="truncate">{{ v.product.base_product.name }}</span>
                  </td>
                  <td class="text-center font-bold">
                    {{ v.quantity.toLocaleString() }}
                  </td>
                  <td class="text-right">
                    {{ ((v.price || 0) * (v.quantity || 0)).toLocaleString() }}
                  </td>
                </tr>
                <tr
                  v-for="([etk, et], ei) in Object.entries(v.order_item_extra_options || {})"
                  :key="i"
                  class="text-sm"
                  :class="{
                    'details first': ei === 0,
                    'details last':
                      ei === Object.entries(v.order_item_extra_options || {}).length - 1,
                  }"
                >
                  <td class="text-center !pt-0">{{ i + 1 }}.{{ ei + 1 }}</td>
                  <td class="text-left !pt-0">
                    <span class="truncate">{{ et.product_extra_option.name }} (extra)</span>
                  </td>
                  <td class="text-center !pt-0">
                    x{{ ((et.quantity || 0) * (v.quantity || 0))?.toLocaleString() }}
                  </td>
                  <td class="text-right !pt-0">
                    {{
                      ((et.price || 0) * (et.quantity || 0) * (v.quantity || 0)).toLocaleString()
                    }}
                  </td>
                </tr>
              </template>

              <tr class="border-t border-dashed dv">
                <td class="text-left" colspan="2">Sub Total</td>
                <td class="text-center font-bold">{{ props.data.order_items.length }}</td>
                <td class="text-right">
                  {{ feature.currencySymbol }} {{ totalPriceWithoutVat.toLocaleString() }}
                </td>
              </tr>

              <tr>
                <td class="text-left" colspan="3">Vat ({{ feature.laoVat.value * 100 }} %)</td>
                <td class="text-right">
                  {{ feature.currencySymbol.value }}
                  {{ props.data.total_amount.toLocaleString() }}
                </td>
              </tr>

              <tr>
                <td class="text-left font-bold" colspan="3">Total</td>
                <td class="text-right font-bold">
                  {{ feature.currencySymbol }} {{ props.data.total_amount.toLocaleString() }}
                </td>
              </tr>
            </tbody>
          </table>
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
