<script setup lang="tsx">
import { Icon } from "@iconify/vue";
import dayjs from "dayjs";
import type { Order } from "~/interfaces/models/order.model";
import { useFeatureStore } from "~/store/feature";

type BillPaperProps = {
  data: Order;
};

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
</script>
<template>
  <div class="w-full flex justify-center">
    <div class="bill-paper px-4 py-3 trello-shadow w-fit relative" id="bill-paper">
      <button
        @click="pdfGenerator.generatePdf('bill-content', 'bill-paper')"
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
