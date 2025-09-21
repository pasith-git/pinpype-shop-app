<script setup lang="tsx">
import { Icon } from "@iconify/vue";
import SpeedDial from "primevue/speeddial";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";
import type ProductStock from "~/interfaces/models/productStock.model";
import { useCartStore } from "~/store/cart";
import { useCartEditOrderStore } from "~/store/cartEditOrder";
import { useFeatureStore } from "~/store/feature";
import { useToast } from "@/lib/toast/useToast";
import type Response from "~/interfaces/models/response.model";
import type ProductExtraOption from "~/interfaces/models/productExtraOption.model";
import _ from "lodash";
import Popover from "primevue/popover";
import type ProductGallery from "~/interfaces/models/productGallery.model";
import Image from "primevue/image";
import { isNotPendingAccountSchema } from "~/schemas/modificationApproval.schema";

type OrderCardProps = {
  data: ProductStock;
  activeQuantity: number;
  isAdded?: boolean;
  cartStore: ReturnType<typeof useCartStore> | ReturnType<typeof useCartEditOrderStore>;
};
const props = defineProps<OrderCardProps>();

const { addToast } = useToast();
const { $shopFetch, $nuxtSocket } = useNuxtApp();

const featureStore = useFeatureStore();
const cart = storeToRefs(props.cartStore);
const feature = storeToRefs(featureStore);
const route = useRoute();

const data = toRef(props, "data");
const isAdded = toRef(props, "isAdded");
const items = ref<ProductExtraOption[]>([]);

const emits = defineEmits([
  "add-item",
  "remove-item",
  "update-quantity",
  "add-product-extra-option",
]);

const op = ref();
const isToggled = ref(false);

async function getProductExtraOptionByProductCategoryId(event: any, product_category_id: number) {
  op.value.toggle(event);
  isToggled.value = !isToggled.value;
  function handleResponse(res: any) {
    if (res.status === 200) {
      items.value = ((res.data || []) as ProductExtraOption[]).map((v) => ({
        label: _.capitalize(v.name),
        icon: "fluent:star-add-16-filled",
        quantity: 1,
        ...v,
      }));
    } else {
      addToast(JSON.stringify(res.errors), "error");
    }
  }

  try {
    const res = await $shopFetch<Response<ProductExtraOption[]>>(apiPath.productExtraOption.main, {
      ignoreResponseError: true,
      method: "GET",
      query: {
        filter_equal_by_shop_package_payment_id: route.params.pid,
        product_category_id,
      },
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
    });
    handleResponse(res);
  } finally {
  }
}

const isGalleriesDialogOpen = ref(false);

function handleOnOpenGalleriesDialog() {
  isGalleriesDialogOpen.value = true;
}

let intervalId: ReturnType<typeof setInterval> | null = null;

const startHoldingUpdatingQuantity = (data: any, quantity: number) => {
  emits("update-quantity", { data, quantity });

  intervalId = setInterval(() => {
    emits("update-quantity", { data, quantity });
  }, 150);

  window.addEventListener("mouseup", stopHoldingUpdatingQuantity);
  window.addEventListener("touchend", stopHoldingUpdatingQuantity);
};

const stopHoldingUpdatingQuantity = () => {
  if (intervalId) {
    clearInterval(intervalId);
    intervalId = null;
  }

  window.removeEventListener("mouseup", stopHoldingUpdatingQuantity);
  window.removeEventListener("touchend", stopHoldingUpdatingQuantity);
};

onUnmounted(() => stopHoldingUpdatingQuantity());

function handleOnClearOrderCard(data: any) {
  emits("remove-item", data);
}
</script>
<template>
  <div class="order-card p-1 trello-shadow rounded-sm h-full">
    <Dialog
      v-model:visible="isGalleriesDialogOpen"
      :style="{ width: `800px` }"
      :modal="true"
      class="headless-ui-shadow border border-solid border-[#c3c3c3]"
      :pt="{ pcCloseButton: { class: `bg-gray-400` } }"
      :closeButtonProps="{
        class: `!bg-gray-300 !border-gray-300 !w-[2rem] !h-[2rem] !hover:bg-gray-400 !hover:border-gray-400`,
      }"
    >
      <template #closeicon>
        <Icon icon="fa-solid:times" :autofocus="false" />
      </template>
      <template #header>
        <div class="title font-bold text-lg">Galleries</div>
        <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
          <div class="wrapper p-3 rounded-full bg-[#7A8191] flex st-shadow">
            <Icon
              icon="streamline-flex:gallery-solid"
              height="none"
              :style="{ width: '24px', height: '24px', color: `white` }"
            />
          </div>
        </div>
      </template>
      <template #default
        ><div
          class="grid grid-cols-3 gap-1 md-grid-cols-3 md:gap-x-1 p-3"
          v-if="data.product_galleries.length > 0"
        >
          <div
            v-for="(pg, pgi) in data.product_galleries"
            :key="pgi"
            class="w-full h-full"
            v-ptooltip="{
              content: pg.title || '',
              popperTriggers: ['hover'],
              placement: 'top',
            }"
          >
            <Image
              class="w-full"
              image-class="w-full rounded overflow-hidden"
              :preview="true"
              height="200"
              :src="`${apiBaseUrl}${apiPath.image.read}/product-galleries?q=${pg.id}/compressed_${pg.image_path}`"
            />
          </div>
        </div>
        <div v-if="data.product_galleries.length === 0" class="p-3 text-center">
          No gallery found
        </div></template
      >
    </Dialog>
    <div class="image flex justify-center items-center bg-[#bdbdbd] rounded-sm h-[140px] relative">
      <button
        type="button"
        class="bg-blue-500 rounded-full p-2 flex"
        style="position: absolute; left: 0; bottom: 0; margin: 5px"
        @click="handleOnOpenGalleriesDialog"
      >
        <Icon
          icon="streamline-flex:gallery-solid"
          height="none"
          :style="{ width: '20px', height: '20px', color: `white` }"
        />
      </button>

      <button
        type="button"
        class="bg-blue-500 rounded-full p-2 flex"
        style="position: absolute; right: 0; bottom: 0; margin: 5px"
        v-if="props.data.base_product.product_category_id && cart.status.value !== 'pending'"
        @click="
          getProductExtraOptionByProductCategoryId(
            $event,
            props.data.base_product.product_category_id,
          )
        "
      >
        <Icon
          :class="{ 'rotate-45 transition-all': isToggled }"
          icon="fa-solid:plus"
          height="none"
          :style="{ width: '20px', height: '20px', color: `white` }"
        />
      </button>
      <Popover ref="op" :append-to="`body`" :baseZIndex="9999">
        <div class="flex flex-col gap-4 w-[20rem]">
          <div class="flex flex-col gap-y-2">
            <div v-if="items.length === 0" class="text-center">None...</div>
            <div v-for="(it, i) in items" :key="i" class="flex items-center">
              <button
                type="button"
                @click="
                  emits('add-product-extra-option', {
                    data: it,
                    id: props.data.id,
                    product_extra_option_id: it.id,
                  })
                "
                class="bg-blue-400 text-white p-2 rounded relative flex-1 font-bold"
                :class="{ 'bg-green-400': cart.data_extra_options.value[props.data.id]?.[it.id] }"
              >
                {{ it.label }} ({{ featureStore.currencySymbol }}{{ " "
                }}{{ it.price.toLocaleString() }})
                <div
                  class="absolute right-0 top-1/2 -translate-1/2"
                  v-if="cart.data_extra_options.value[props.data.id]?.[it.id]"
                >
                  <Icon
                    icon="emojione:white-heavy-check-mark"
                    height="none"
                    :style="{ width: '25px', height: '25px' }"
                  />
                </div>
              </button>
              <div
                class="flex h-full items-center"
                v-if="
                  Object.keys(cart.data_extra_options.value[props.data.id]?.[it.id] || {}).length >
                  0
                "
              >
                <button
                  type="button"
                  @click="cartStore.updateBaseExtraOptions(props.data.id, -1, it.id)"
                  class="h-[25px] px-2 trello-shadow flex items-center ml-2 rounded border border-solid border-white transition-all hover:border-blue-500 bg-blue-400 text-white"
                >
                  <Icon
                    icon="ic:baseline-minus"
                    height="none"
                    :style="{ width: '10px', height: '10px' }"
                  />
                </button>
                <div class="grow truncate mx-2">
                  {{
                    cart.data_extra_options.value[props.data.id]?.[
                      it.id
                    ]?.quantity?.toLocaleString()
                  }}
                </div>
                <button
                  type="button"
                  @click="cartStore.updateBaseExtraOptions(props.data.id, 1, it.id)"
                  class="h-[25px] px-2 trello-shadow flex items-center mr-2 rounded border border-solid border-white transition-all hover:border-blue-500 bg-blue-400 text-white"
                >
                  <Icon
                    icon="ic:baseline-plus"
                    height="none"
                    :style="{ width: '10px', height: '10px' }"
                  />
                </button>
              </div>
            </div>
          </div></div
      ></Popover>
      <template v-if="data.product_image_path">
        <img
          class="h-full w-full object-fit rounded-md md-shadow"
          :src="`${apiBaseUrl}${apiPath.image.read}/products?q=${data.id}/compressed_${data.product_image_path}`"
        />
      </template>
      <template v-else>
        <Icon
          icon="majesticons:image"
          height="none"
          :style="{ width: '100px', height: '100px', color: 'white' }"
        />
      </template>
      <div
        class="absolute top-0 right-0 bg-white py-0.5 px-2 text-sm font-bold rounded-es-sm"
        v-ptooltip="{
          ariaId: 'cell',
          computeTransformOrigin: true,
          popperTriggers: ['hover'],
          content: `${data.product_size?.name} / ${data.quantity.toLocaleString()}`,
          placement: 'top',
        }"
      >
        {{ data.product_size?.name[0]?.toUpperCase() }} / {{ data.quantity.toLocaleString() }}
      </div>
    </div>
    <div class="title font-bold text-center relative mt-0.5">
      <span class="cell-tooltip">{{ data.base_product.name }}</span>
      <span class="truncate block"> {{ data.base_product.name }}</span>
    </div>

    <div class="price flex text-xl font-extrabold relative mt-1">
      <span class="cell-tooltip">
        {{ `${feature.currencySymbol.value} ${data.price.toLocaleString()}` }}</span
      >
      <span class="truncate block">
        {{ `${feature.currencySymbol.value} ${data.price.toLocaleString()}` }}</span
      >
    </div>
    <template
      v-if="
        cart.status.value !== 'pending' &&
        props.data.quantity > cartStore.getActiveQuantity(props.data)
      "
    >
      <button
        type="button"
        v-if="!isAdded"
        class="btn-active w-full text-center text-white transition-all py-1.5 mt-2 h-[35px]"
        :class="{
          'bg-red-500 hover:bg-red-600': isAdded,
          'bg-blue-500 hover:bg-blue-600': !isAdded,
        }"
        @click="!isAdded ? emits('add-item', data) : emits('remove-item', data)"
      >
        {{ !isAdded ? "Add" : "Remove" }}
      </button>
      <div
        v-else
        class="h-[35px] btn-active w-full text-center transition-all mt-2 border border-solid border-blue-500"
      >
        <div class="flex h-full items-center relative">
          <button
            type="button"
            class="h-[25px] rounded-full text-xs px-2 trello-shadow flex items-center mr-2 rounded border border-solid border-white transition-all hover:border-red-500 bg-red-400 text-white"
            style="
              position: absolute;
              left: 50%;
              top: 0;
              margin: 5px 0;
              transform: translate(-50%, -100%);
            "
            v-if="isAdded"
            @click="handleOnClearOrderCard(data)"
          >
            C
          </button>
          <button
            type="button"
            @mousedown="startHoldingUpdatingQuantity(data, -1)"
            @mouseup="stopHoldingUpdatingQuantity"
            @mouseleave="stopHoldingUpdatingQuantity"
            @touchstart.prevent="startHoldingUpdatingQuantity(data, -1)"
            @touchend="stopHoldingUpdatingQuantity"
            class="h-[25px] px-2 trello-shadow flex items-center ml-2 rounded border border-solid border-white transition-all hover:border-blue-500 bg-blue-400 text-white"
          >
            <Icon
              icon="ic:baseline-minus"
              height="none"
              :style="{ width: '20px', height: '20px' }"
            />
          </button>
          <div class="grow truncate">
            {{ activeQuantity }} / {{ data.quantity.toLocaleString() }}
          </div>
          <button
            type="button"
            @mousedown="startHoldingUpdatingQuantity(data, 1)"
            @mouseup="stopHoldingUpdatingQuantity"
            @mouseleave="stopHoldingUpdatingQuantity"
            @touchstart.prevent="startHoldingUpdatingQuantity(data, 1)"
            @touchend="stopHoldingUpdatingQuantity"
            class="h-[25px] px-2 trello-shadow flex items-center mr-2 rounded border border-solid border-white transition-all hover:border-blue-500 bg-blue-400 text-white"
          >
            <Icon
              icon="ic:baseline-plus"
              height="none"
              :style="{ width: '20px', height: '20px' }"
            />
          </button>
        </div>
      </div>
    </template>
    <template v-if="!(cart.status.value !== 'pending')">
      <div class="h-[35px] btn-active w-full text-center transition-all mt-2">
        <div class="flex h-full items-center bg-[#F7CB18] justify-center font-bold">
          Clearing order...
        </div>
      </div>
    </template>
    <template v-if="!(props.data.quantity > cartStore.getActiveQuantity(props.data))">
      <div class="h-[35px] btn-active w-full text-center transition-all mt-2">
        <div class="flex h-full items-center bg-green-500 text-white justify-center font-bold">
          Full
        </div>
      </div>
    </template>
  </div>
</template>
<style scoped>
.order-card .cell-tooltip {
  width: 100% !important;
  bottom: 0;
}
.order-card .title:hover .cell-tooltip {
  visibility: visible;
  bottom: 30px;
  opacity: 1;
}
</style>
