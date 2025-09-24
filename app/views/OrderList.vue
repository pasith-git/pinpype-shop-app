<script setup lang="tsx">
import { apiPath } from "~/constants/api.constant";
import { useCartStore, type CartItem } from "~/store/cart";
import { Icon } from "@iconify/vue";
import { useFeatureStore } from "~/store/feature";
import InputNumber from "primevue/inputnumber";
import type { useCartEditOrderStore } from "~/store/cartEditOrder";

type OrderListProps = {
  id: string;
  data: CartItem;
  isAdded?: boolean;
  cartStore: ReturnType<typeof useCartStore> | ReturnType<typeof useCartEditOrderStore>;
};

const props = defineProps<OrderListProps>();

const featureStore = useFeatureStore();
const feature = storeToRefs(featureStore);

const cart = storeToRefs(props.cartStore);

const data = toRef(props, "data");

const emits = defineEmits(["quantity-value-change", "remove-item"]);

const activeQuantity = computed(() => {
  return (
    data.value.base.quantity - props.cartStore.getActiveOtherQuantity(props.id, data.value.base)
  );
});

const getExtraOptionTotal = computed(() => {
  return props.cartStore.calculateExtraOptionTotal(data.value.data_extra_options);
});
</script>
<template>
  <div class="order-list flex">
    <div class="image h-[40px] w-[40px] min-w-[40px] min-h-[40px]">
      <template v-if="data.base.product_image_path">
        <img
          class="md-shadow w-full h-full"
          :src="`${$config.app.baseApiUri}${apiPath.image.read}/products?q=${data.id}/compressed_${data.base.product_image_path}`"
        />
      </template>
      <template v-else>
        <div class="bg-[#bdbdbd] flex rounded-md p-1 h-full w-full">
          <Icon
            icon="majesticons:image"
            height="none"
            :style="{ width: '100%', height: '100%', color: 'white' }"
          />
        </div>
      </template>
    </div>

    <div class="ml-1.5 flex flex-col justify-between w-full truncate">
      <div class="title font-bold relative text-sm">
        <span class="truncate block"> {{ data.base.base_product.name }}</span>
      </div>
      <div class="price font-bold relative flex items-center">
        <span class="truncate block">
          {{ `${feature.currencySymbol.value} ${data.active_price.toLocaleString()}` }}
          <span class="text-xs opacity-45 ml-1">{{
            `${data.base.price.toLocaleString()} x ${data.quantity.toLocaleString()}`
          }}</span></span
        ><span class="text-xs opacity-45 ml-1" v-if="getExtraOptionTotal > 0"
          >({{ getExtraOptionTotal.toLocaleString() }} extra)</span
        >
      </div>
    </div>
    <div class="quantity-input w-[150px]">
      <template v-if="cart.status.value !== 'pending'">
        <div class="relative">
          <button
            type="button"
            @click="emits('remove-item', data.id)"
            class="absolute left-0 top-0 bg-[var(--default-failed)] z-10 -translate-x-1/2 -translate-y-1/2 flex p-1 text-white rounded-full trello-shadow border border-solid border-white transition-all hover:scale-125"
          >
            <Icon
              icon="ic:baseline-minus"
              height="none"
              :style="{ width: '15px', height: '15px' }"
            />
          </button>
          <InputNumber
            inputId="minmax-buttons"
            mode="decimal"
            :step="1"
            showButtons
            :default-value="data.quantity"
            :min="1"
            :max="activeQuantity"
            placeholder="1"
            @input="
              (e) => {
                const value = Number((e.value ? String(e.value) : '1').replace(/,/g, ''));
                emits('quantity-value-change', value);
              }
            "
            fluid
          />
        </div>
      </template>
      <template v-else>
        <div
          class="font-bold flex justify-center items-center h-full border border-solid border-[#F7CB18] rounded"
        >
          {{ data.quantity }}
        </div>
      </template>
    </div>
  </div>
  <div class="et-options" v-if="Object.keys(props.data.data_extra_options).length > 0">
    <div class="border-t border-solid w-[5rem] mt-1"></div>
    <div class="font-bold">Options</div>
    <div
      v-for="([etk, et], i) in Object.entries(props.data.data_extra_options)"
      :key="i"
      class="flex items-center"
    >
      <span class="mr-4">{{ `${et.name} x${et.quantity}` }}</span>
      <span class="mr-4">{{ feature.currencySymbol.value }}{{ " " }}{{ et.price }}</span>

      <span class="font-bold"
        >{{ feature.currencySymbol.value }}{{ " " }}{{ et.price * (et?.quantity || 1) }}</span
      >
      <div class="flex h-full items-center" v-if="cart.status.value !== 'pending'">
        <button
          type="button"
          @click="cartStore.updateActiveExtraOptions(props.id, -1, parseInt(etk))"
          class="h-[25px] px-2 trello-shadow flex items-center ml-2 rounded border border-solid border-white transition-all hover:border-blue-500 bg-blue-400 text-white"
        >
          <Icon icon="ic:baseline-minus" height="none" :style="{ width: '10px', height: '10px' }" />
        </button>
        <div class="grow truncate mx-2">
          {{ et.quantity?.toLocaleString() }}
        </div>
        <button
          type="button"
          @click="cartStore.updateActiveExtraOptions(props.id, 1, parseInt(etk))"
          class="h-[25px] px-2 trello-shadow flex items-center mr-2 rounded border border-solid border-white transition-all hover:border-blue-500 bg-blue-400 text-white"
        >
          <Icon icon="ic:baseline-plus" height="none" :style="{ width: '10px', height: '10px' }" />
        </button>
      </div>
    </div>
  </div>
</template>
<style></style>
