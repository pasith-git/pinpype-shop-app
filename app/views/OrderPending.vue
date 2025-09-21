<script setup lang="tsx">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiPath } from "@/constants/api.constant";
import dayjs, { filterBetweenDates } from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import _ from "lodash";
import Carousel from "~/components/features/Carousel.vue";
import { dateStr } from "~/constants/feature.constant";
import { type Order, type SortOrder } from "~/interfaces/models/order.model";
import { RoleSystem } from "~/interfaces/models/role.model";
import { useCartStore } from "~/store/cart";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";

const route = useRoute();

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();

const cartStore = useCartStore();

const cart = storeToRefs(cartStore);

const feature = storeToRefs(featureStore);

const preAuth = storeToRefs(preAuthStore);

const emits = defineEmits(["handleOrderPending", "clearOrderPending"]);

const isRoleAllowed = computed(() =>
  hasAtLeastOnePermissionOrRole(
    [RoleSystem.SUPERADMIN],
    preAuth.activeUser.value?.role_names || [],
  ),
);

const { addToast } = useToast();

const { $shopFetch, $viewport } = useNuxtApp();

const isCreating = ref(false);
const isUpdating = ref(false);

const {
  value: dataTableFilters,
  update: updateDataTableFilters,
  nonUndefinedValue: nonUndefinedDataTableFilters,
  reset: resetDataTableFilters,
} = useRefRef({
  name: "data_table_filters",
  limit: 10,
  filterGlobal: undefined as undefined | string,
  currentPage: 1,
  sort_by_product_count: undefined as undefined | SortOrder,
  sort_by_created_at: "desc" as undefined | SortOrder,
  filter_equal_by_status: "PENDING",
  offset: undefined as undefined | number,
});

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const totalCountOrderDetails = ref("");

const {
  data: orderDetailData,
  status,
  refresh: orderDetailRefresh,
} = useAsyncData(`orderDetails:${nonUndefinedDataTableFilters.value}`, () =>
  $shopFetch<Response<Order[]>>(apiPath.order.main, {
    query: {
      ...nonUndefinedDataTableFilters.value,
      filter_equal_by_shop_package_payment_id: route.params.pid,
    },
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");

      totalCountOrderDetails.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountOrderDetails.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError() {
      rowStatus.value = "not found";
    },
    onRefresh() {
      orderDetailRefresh();
    },
  }),
);

defineExpose({
  orderDetailRefresh,
});

watch(dataTableFilters, () => {
  orderDetailRefresh();
});

const data = computed(() => {
  const result = (orderDetailData.value?.data || []).map((value, index) => ({
    no: dataTableFilters.value.limit
      ? (
          index +
          1 +
          (dataTableFilters.value.currentPage - 1) * dataTableFilters.value.limit
        ).toString()
      : (index + 1).toString(),
    ...value,
    product_count: value.order_items.length,
  }));
  return dynamicMultiSort(result, [
    { key: "product_count", order: dataTableFilters.value.sort_by_product_count },
  ]);
});

function viewportCarouselConfig() {
  const result: any = {};
  if ($viewport.isGreaterOrEquals("2xl")) {
    result["itemsToShow"] = 5;
  } else if ($viewport.isGreaterOrEquals("xl")) {
    result["itemsToShow"] = 5;
  } else if ($viewport.isGreaterOrEquals("lg")) {
    result["itemsToShow"] = 3;
  } else if ($viewport.isGreaterOrEquals("md")) {
    result["itemsToShow"] = 1;
  } else if ($viewport.isGreaterOrEquals("sm")) {
    result["itemsToShow"] = 1;
  } else {
    result["itemsToShow"] = 1;
  }

  return result;
}
</script>
<template>
  <div class="order-pending p-4" v-if="(orderDetailData?.data || []).length > 0">
    <div>
      <Carousel
        :wrapAround="false"
        :list="orderDetailData?.data || []"
        :itemsToShow="viewportCarouselConfig().itemsToShow"
        :autoplay="0"
        pauseAutoplayOnHover
      >
        <template #content="v">
          <div
            class="order-pending-carousel-item font-bold bg-[#F7CB18] p-2 rounded-md relative flex"
          >
            <span class="cell-tooltip"
              >{{ dayjs.utc(v.item.created_at).tz().format(dateStr.dateTime) }}{{ " | "
              }}{{ v.item.description }}</span
            >
            <span class="truncate block">
              {{ dayjs.utc(v.item.created_at).tz().format(dateStr.dateTime) }}</span
            >
            {{ " | " }}
            <span class="truncate">{{ v.item.description }}</span>
            <button
              @click="
                cart.orderRef.value === v.item.order_ref
                  ? emits('clearOrderPending')
                  : emits('handleOrderPending', v.item)
              "
              class="absolute bottom-[15px] right-[8px] p-[5px] bg-white flex translate-y-1/2 rounded-full amazon-shadow hover:scale-130 transition-all"
            >
              <template v-if="cart.orderRef.value === v.item.order_ref">
                <Icon
                  icon="heroicons:x-mark-16-solid"
                  :class="{ 'text-[var(--default-failed)]': cart.status.value === 'pending' }"
                  height="none"
                  :style="{ height: '15px', width: '15px' }"
                />
              </template>
              <template v-else>
                <Icon
                  icon="mingcute:check-fill"
                  class="text-black"
                  height="none"
                  :style="{ height: '15px', width: '15px' }"
                />
              </template>
            </button>
          </div>
        </template>
      </Carousel>
    </div>
  </div>
</template>
<style>
.cell-tooltip {
  width: 100%;
  bottom: 0;
}
.order-pending-carousel-item:hover .cell-tooltip {
  visibility: visible;
  bottom: 50px;
  opacity: 1;
}

.order-pending .carousel__viewport {
  overflow: unset;
}
</style>
