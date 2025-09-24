<script setup lang="tsx">
import dayjs from "@/helpers/dayjs.helper";
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import { useFullscreen } from "@vueuse/core";
import _ from "lodash";
import Button from "primevue/button";
import ConfirmPopup from "primevue/confirmpopup";
import Dialog from "primevue/dialog";
import Divider from "primevue/divider";
import InputGroup from "primevue/inputgroup";
import InputGroupAddon from "primevue/inputgroupaddon";
import InputText from "primevue/inputtext";
import OverlayBadge from "primevue/overlaybadge";
import Popover from "primevue/popover";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DataNotFound from "~/components/DataNotFound.vue";
import Calculator from "~/components/features/Calculator.vue";
import LakBill from "~/components/features/LakBill.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import EllipsisPagination from "~/components/pagination/EllipsisPagination.vue";
import PreLoad from "~/components/PreLoad.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import TriDot from "~/components/TriDot.vue";
import { apiPath } from "~/constants/api.constant";
import { dateStr } from "~/constants/feature.constant";
import message from "~/constants/message.constant";
import {
  orderPaymentTypeSelectors,
  orderStatusSelectors,
  type Order,
} from "~/interfaces/models/order.model";
import type ProductExtraOption from "~/interfaces/models/productExtraOption.model";
import type ProductStock from "~/interfaces/models/productStock.model";
import type Response from "~/interfaces/models/response.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";
import type { Table } from "~/interfaces/models/table.model";
import { useCartStore, type CartItem } from "~/store/cart";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import type { DynamicField } from "~/types/field";
import BillPaper from "~/views/BillPaper.vue";
import OrderCard from "~/views/OrderCard.vue";
import OrderList from "~/views/OrderList.vue";

const route = useRoute();
const router = useRouter();

const preAuthStore = usePreAuthStore();

const featureStore = useFeatureStore();
const feature = storeToRefs(featureStore);

const cartStore = useCartStore();

const cart = storeToRefs(cartStore);

const { addToast } = useToast();

const { $shopFetch, $viewport } = useNuxtApp();

const orderRef = ref(generateOrderRef("PP"));

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const data = ref<ProductStock[]>([]);
const originalData = ref<ProductStock[]>([]);
const dataLength = ref(0);
const orderPendingData = ref<Order[]>([]);
const orderPendingRef = ref<any>(null);

const dataTableFilters = useRefRef<any>({
  name: "data_table_filters",
  limit: 34,
  filter_global: undefined as undefined | string,
  current_page: 1,
  category_id: "" as string,
  product_type_id: "" as string,
});

function sortData(v: ProductStock[], sorts: any) {
  return dynamicMultiSort(v, []);
}

const myShop = ref<ShopTrackingUser>();

const {
  data: myShopData,
  status: myShopDataStatus,
  refresh: myShopRefresh,
} = useAsyncData(`myShop:${dataTableFilters.value}`, () =>
  $shopFetch<Response<ShopTrackingUser[]>>(apiPath.shop.main, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
      filter_equal_by_shop_id: route.params.sid,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      myShop.value = data.response._data.data?.[0] || {};
    },
    onRefresh() {
      myShopRefresh();
    },
  }),
);

function mutateData(v: ProductStock[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.value.limit
      ? index +
        1 +
        (dataTableFilters.value.value.current_page - 1) * dataTableFilters.value.value.limit
      : index + 1,
    readable_price: formatNumber(value.price),
    readable_quantity: value.quantity.toLocaleString(),
    can_delete_row: true,
  }));
}

function globalFilter(data: ProductStock[], inputValue: string) {
  const search = inputValue.toLowerCase();
  return data.filter((item) => JSON.stringify(item).toLowerCase().includes(search));
}

function specificFilter(data: ProductStock[], inputValue: string, path: string) {
  const search = inputValue.toLowerCase();
  return data.filter((item) =>
    JSON.stringify(getNestedValue(item, path)).toLowerCase().includes(search),
  );
}

function handleCategoryFilters(inputValue: string, path: string) {
  dataTableFilters.update("current_page", 1);
  dataTableFilters.update(
    "category_id",
    dataTableFilters.value.value.category_id !== inputValue ? inputValue : "",
  );
}

function handleProductTypeFilters(inputValue: string, path: string) {
  dataTableFilters.update("current_page", 1);
  dataTableFilters.update(
    "product_type_id",
    dataTableFilters.value.value.product_type_id !== inputValue ? inputValue : "",
  );
}

function filter(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  const globalFilterValue = (dt.filter_global || "").toLowerCase();
  return data.filter((v) => {
    return (
      toSafeString(v.base_product.name).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.base_product.product_category?.name)
        .toLowerCase()
        .includes(globalFilterValue) ||
      toSafeString(v.base_product.product_type?.name).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.base_product.product_brand?.name).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.price).toLowerCase().includes(globalFilterValue) ||
      toSafeString(v.readable_price).toLowerCase().includes(globalFilterValue)
    );
  });
}

function handlePaginationChange(e: any) {
  dataTableFilters.update("current_page", e);
}

function dFilter(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  return dynamicFilter(data, []);
}

function sort(data: typeof originalData.value, dt: typeof dataTableFilters.value.value) {
  return sortData(data, {});
}

function fullOptionFilter(
  data: typeof originalData.value,
  dt: typeof dataTableFilters.value.value,
) {
  const result = dFilter(
    specificFilter(
      specificFilter(filter(data, dt), dt.category_id, "base_product.product_category_id"),
      dt.product_type_id,
      "base_product.product_type_id",
    ),
    dt,
  );
  dataLength.value = result.length;
  return sort(
    fetchPaginatedData(result, dt.current_page, dt.limit, dt.limit === 1000).data.map((v, i) => {
      return {
        ...v,
        no: i + 1 + (dt.current_page - 1) * dt.limit,
      };
    }),
    dt,
  );
}

watch(
  () => dataTableFilters.value.value,
  (dt) => {
    const result = fullOptionFilter(originalData.value, dt);
    data.value = result;
    if (rowStatus.value !== "loading") {
      rowStatus.value = data.value.length > 0 ? "found" : "not found";
    }
  },
  { deep: true },
);

onMounted(() => {
  handleSearchDataSubmit();
});

function countProductType(products: ProductStock[]) {
  const productTypeMap = new Map<number, { id: number; name: string; count: number }>();

  for (const product of products) {
    const productType = product.base_product?.product_type;

    if (!productType || !productType.id) continue;

    if (!productTypeMap.has(productType.id)) {
      productTypeMap.set(productType.id, {
        id: productType.id,
        name: productType.name || "Unnamed",
        count: 0,
      });
    }

    productTypeMap.get(productType.id)!.count++;
  }

  return Array.from(productTypeMap.values());
}

function countCategories(products: ProductStock[]) {
  const categoryMap = new Map<number, { id: number; name: string; count: number }>();

  for (const product of products) {
    const category = product.base_product?.product_category;

    if (!category || !category.id) continue;

    if (!categoryMap.has(category.id)) {
      categoryMap.set(category.id, {
        id: category.id,
        name: category.name || "Unnamed",
        count: 0,
      });
    }

    categoryMap.get(category.id)!.count++;
  }

  return Array.from(categoryMap.values());
}

const categorySelectors = computed(() => {
  return countCategories(originalData.value);
});

const productTypeSelectors = computed(() => {
  return countProductType(originalData.value);
});

async function handleSearchDataSubmit() {
  rowStatus.value = "loading";
  dataLength.value = 0;

  function handleResponse(res: any) {
    if (res.status === 200) {
      const resData: any[] = res.data || [];
      data.value = fullOptionFilter(mutateData(resData), dataTableFilters.value.value);
      originalData.value = mutateData(resData);
      rowStatus.value = resData.length > 0 ? "found" : "not found";
    } else {
      addToast(JSON.stringify(res.errors), "error");
      rowStatus.value = "not found";
    }
  }

  function handleOrderPendingResponse(res: any) {
    orderPendingData.value = res.data || [];
  }

  try {
    const res = await $shopFetch<Response<ProductStock[]>>(apiPath.productStock.main, {
      ignoreResponseError: true,
      method: "GET",
      query: {
        filter_equal_by_shop_package_payment_id: route.params.pid,
        filter_equal_by_shop_tracking_id: route.params.sid,
        filter_equal_by_is_active: true,
      },
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
    });
    handleResponse(res);

    const orderPendingRes = await $shopFetch<Response<Order[]>>(apiPath.order.main, {
      ignoreResponseError: true,
      method: "GET",
      query: {
        filter_equal_by_shop_package_payment_id: route.params.pid,
        filter_equal_by_shop_tracking_id: route.params.sid,
        status: "PENDING",
      },
      onRefresh(res: any) {
        handleOrderPendingResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
    });
    handleOrderPendingResponse(orderPendingRes);
  } finally {
  }
}

const breadcrumbList = computed(() =>
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    {
      name: `orders (${myShop.value?.shop_tracking.name})`,
      url: `/orders/${route.params.pid}/${route.params.sid}`,
    },
  ]),
);

function viewportCarouselConfig() {
  const result: any = {};
  if ($viewport.isGreaterOrEquals("2xl")) {
    result["itemsToShow"] = 7;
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

function handleAddingProductExtraOptions(v: {
  data: ProductExtraOption;
  id: number;
  product_extra_option_id: number;
}) {
  cartStore.updateInitBaseExtraOptions(v.id, v.product_extra_option_id, v.data);
}

function handleUpdateQuantity(v: { data: ProductStock; quantity: number }) {
  cartStore.updateQuantityEd(
    v.data.id,
    v.data,
    v.quantity,
    cart.data_extra_options.value[v.data.id],
  );
}

function handleAddItem(data: ProductStock) {
  cartStore.addItem(data.id, data, 1, cart.data_extra_options.value[data.id]);
}

function handleRemoveItem(data: ProductStock) {
  cartStore.removeItem(data.id, cart.data_extra_options.value[data.id]);
}

const basePaidAmount = ref("0");
const paidAmount = computed(() => {
  const onlyNumberPaidAmount = basePaidAmount.value.match(/\d+/);
  return !isNaN(Number(onlyNumberPaidAmount?.[0])) ? Number(onlyNumberPaidAmount?.[0]) : 0;
});

const change = computed(() => {
  return paidAmount.value - (cart.totalPrice.value + cart.totalPrice.value * feature.laoVat.value);
});

const {
  value: descriptionField,
  reset: resetDescriptionField,
  update: updateDescriptionField,
} = useRefRef<DynamicField>({
  name: "description",
  type: "textarea",
  label: "Description",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "Description",
    class: "h-[100px]",
  },
});

const {
  value: paymentTypeField,
  reset: resetPaymentTypeField,
  update: updatePaymentTypeField,
} = useRefRef<DynamicField>({
  name: "payment_type",
  type: "selector",
  label: "Payment type",
  value: "",
  options: orderPaymentTypeSelectors,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "Payment type",
    class: "h-[40px]",
  },
});

const {
  value: statusField,
  reset: resetStatusField,
  update: updateStatusField,
} = useRefRef<DynamicField>({
  name: "status",
  type: "selector",
  label: "Status",
  value: "",
  options: orderStatusSelectors,
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "Status",
    class: "h-[40px]",
  },
});

const { data: baseTableSelectors, refresh: refreshTableSelector } = useAsyncData(`t`, () =>
  $shopFetch<Response<Table[]>>(apiPath.table.getAll, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
      filter_equal_by_shop_tracking_id: route.params.sid,
    },
    onRefresh() {
      refreshTableSelector();
    },
    ignoreResponseError: true,
  }),
);

const tableSelectors = computed(() => {
  return baseTableSelectors.value?.data?.map((v) => ({ id: v.id, name: v.name })) || [];
});

const tableField = useRefRef<DynamicField>({
  name: "table",
  type: "selector",
  label: "Table",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    label: "name",
    placeholder: "Table",
    class: "h-[40px]",
  },
});

function handleResetOrderAdditionDialog() {
  tableField.reset();
  resetDescriptionField();
  resetPaymentTypeField();
  resetStatusField();
}

const clearConfirm = useConfirm();
const requireClearConfirmation = (event: any) => {
  clearConfirm.require({
    target: event.currentTarget,
    group: "clear",
    message: "Are you sure?",
    accept: () => {
      cartStore.reset();
      basePaidAmount.value = "0";
      handleResetOrderAdditionDialog();
      if (cart.status.value === "pending") {
        cartStore.reset();
      }
    },
    reject: () => {},
  });
};

const payLoading = ref(false);
const payConfirm = useConfirm();
const requirePayConfirmation = (event: any, isCancelled?: boolean) => {
  payConfirm.require({
    target: event.currentTarget,
    group: "pay",
    message: "Are you sure?",
    accept: async () => {
      payLoading.value = true;
      try {
        if (!cart.orderRef.value) {
          const res = await $shopFetch<Response<any>>(apiPath.features.sellProducts, {
            ignoreResponseError: true,
            method: "POST",
            body: {
              shop_package_payment_id: route.params.pid,
              shop_tracking_id: route.params.sid,
              product_items: Object.values(cart.data.value).map((v) => {
                return {
                  quantity: v.quantity,
                  product_id: v.id,
                  product_item_extra_options: Object.values(v.data_extra_options || {}).map(
                    (pv) => ({
                      product_extra_option_id: pv.id,
                      quantity: pv.quantity,
                    }),
                  ),
                };
              }),
              order_id: orderRef.value,
              received_amount: paidAmount.value,
              status: statusField.value.value?.id || undefined,
              table_id: tableField.value.value.value?.id || undefined,
              payment_type: paymentTypeField.value.value?.id || undefined,
              description: descriptionField.value.value || undefined,
            },
          });

          if (!res.errors) {
            addToast(message.created, "success");
            handleSearchDataSubmit();
            cartStore.reset();
            basePaidAmount.value = "0";
            handleResetOrderAdditionDialog();
            orderRef.value = generateOrderRef("PP");
          } else {
            addToast(JSON.stringify(res.errors), "error");
          }
        } else {
          const res = await $shopFetch<Response<any>>(
            apiPath.features.order + "/" + encodeURIComponent(cart.orderRef.value),
            {
              ignoreResponseError: true,
              method: "PUT",
              body: {
                shop_package_payment_id: route.params.pid,
                received_amount: paidAmount.value || undefined,
                status: isCancelled ? "CANCELLED" : statusField.value.value?.id || undefined,
              },
            },
          );
          if (!res.errors) {
            addToast(`Cleared order ${cart.orderRef.value} successfully`, "success");
            handleSearchDataSubmit();
            orderPendingRef.value?.orderDetailRefresh();
            cartStore.reset();
            basePaidAmount.value = "0";
            handleResetOrderAdditionDialog();
            orderRef.value = generateOrderRef("PP");
          } else {
            addToast(JSON.stringify(res.errors), "error");
          }
        }
      } catch (err) {
        addToast(JSON.stringify(err), "error");
      } finally {
        payLoading.value = false;
      }
    },
    reject: () => {},
  });
};

const isDialogViewOrderOpen = ref(false);
const isOrderAdditionDialogOpen = ref(false);
const isBillPaperDialogOpen = ref(false);

function handleOrderAdditionFieldsChange(e: any) {
  if (e.isNull === undefined) {
    tableField.update("value", e.value, e.name);
    updateStatusField("value", e.value, e.name);
    updateDescriptionField("value", e.value, e.name);
    updatePaymentTypeField("value", e.value, e.name);
  } else {
  }
}

function handleCategorySearch(name: string) {
  const baseFilterCategoryNames: string[] =
    dataTableFilters.value.value.filter_in_by_category_name?.split(",") || [];
  const nameIndex = baseFilterCategoryNames.indexOf(name);
  if (nameIndex !== -1) {
    baseFilterCategoryNames.splice(nameIndex, 1);
  } else {
    baseFilterCategoryNames.push(name);
  }

  dataTableFilters.update(
    "filter_in_by_category_name",
    baseFilterCategoryNames.length > 0 ? baseFilterCategoryNames.join(",") : undefined,
  );
}

function handleTypeSearch(name: string) {
  const baseFilterTypeNames: string[] =
    dataTableFilters.value.value.filter_in_by_type_name?.split(",") || [];
  const nameIndex = baseFilterTypeNames.indexOf(name);
  if (nameIndex !== -1) {
    baseFilterTypeNames.splice(nameIndex, 1);
  } else {
    baseFilterTypeNames.push(name);
  }

  dataTableFilters.update("offset", undefined);

  dataTableFilters.update(
    "filter_in_by_type_name",
    baseFilterTypeNames.length > 0 ? baseFilterTypeNames.join(",") : undefined,
  );
}

function handleGlobalSearch(e: any) {
  const filterGlobalValue = globalSearch.value;
  dataTableFilters.update("current_page", 1);
  dataTableFilters.update("filter_global", filterGlobalValue || undefined);
}

function handleGlobalSearchOnInput(e: any) {
  globalSearch.value = e.target?.value || "";
  handleGlobalSearch(e);
}

function handleOrderPending(v: Order) {
  updateStatusField("value", { id: "SUCCESS", name: "SUCCESS" });
  tableField.update("value", v.table_id ? { id: v.table?.id, name: v.table?.name } : undefined);
  updateDescriptionField("value", v.description);
  updatePaymentTypeField("value", { id: v.payment_type, name: v.payment_type });
  cart.status.value = "pending";
  cart.orderRef.value = v.order_id;
  orderRef.value = v.order_id;
  const order_items: { [key: string]: CartItem } = {};
  v.order_items.forEach((v) => {
    const extraOptionsRecord = v.order_item_extra_options.reduce((acc, option) => {
      acc[option.id] = {
        ...option,
        name: option.product_extra_option.name,
      };
      return acc;
    }, {});
    order_items[cartStore.getId(v.product_id, extraOptionsRecord)] = {
      id: v.product_id,
      quantity: v.quantity,
      base: v.product,
      active_price: v.price * v.quantity + cartStore.calculateExtraOptionTotal(extraOptionsRecord),
      data_extra_options: extraOptionsRecord,
    };
  });
  cart.data.value = order_items;
}

function handleClearOrderPending() {
  cartStore.reset();
}

const fullScreenRef = ref<HTMLElement | null>(null);
const { isFullscreen, enter, exit, toggle } = useFullscreen(fullScreenRef);

const drawerSelectionVisible = ref(false);

/* watch(
  cart.data,
  (v) => {
    if (Object.values(v).length > 0) {
      drawerSelectionVisible.value = true;
    }
  },
  { deep: true },
); */

const isAllowedToOrder = computed(() => {
  return (
    (statusField.value.value?.name?.toLowerCase() === "success" &&
      cart.totalItems.value > 0 &&
      paidAmount.value >= cart.totalPrice.value) ||
    (statusField.value.value?.name && statusField.value.value?.name?.toLowerCase() !== "success")
  );
});

const helpOp = ref();

const toggleHelpOP = (event) => {
  if (orderPendingData.value.length === 0) return;
  helpOp.value.toggle(event);
};
</script>
<template>
  <PreLoad>
    <template v-if="myShop !== undefined && Object.keys(myShop).length > 0">
      <Popover ref="helpOp">
        <div class="w-fit font-bold p-2 mr-4 gap-y-2 max-w-[650px] overflow-auto">
          <button
            @click="handleOrderPending(op)"
            v-for="(op, i) in orderPendingData"
            :key="i"
            class="btn-view-order text-white px-3 py-2 bg-yellow trello-shadow flex rounded-full items-center border-white border-solid border-2 transition-all hover:scale-105"
          >
            {{ op.order_id }} | {{ op.description || "null" }} |
            {{ dayjs(op.created_at).format(dateStr.readableDateTime) }}
          </button>
        </div>
      </Popover>
      <Drawer
        :dismissable="false"
        :modal="false"
        v-model:visible="drawerSelectionVisible"
        :header="`The order`"
        position="right"
        class="!w-[35rem]"
      >
        <div class="drawer-selection-content">
          <div class="rounded-sm flex flex-col lg-overflow-auto lg-col-span-2 xl-col-span-1 py-2">
            <div class="mx-auto">
              <div class="text-md font-extrabold st-shadow px-4 py-1 w-fit rounded-sm">
                {{ orderRef }}
              </div>
            </div>
            <div class="cart-menu py-2 px-1 overflow-auto min-h-[200px] grow h-[250px]">
              <VMenu class="h-full" placement="right-start" :distance="20">
                <template #popper><button class="px-2 py-1">Hello!</button></template>
                <div class="h-full">
                  <template v-if="Object.values(cart.data.value).length > 0">
                    <div
                      v-for="(c, i) in Object.keys(cart?.data.value || [])"
                      :key="i"
                      class="cart-item mt-3"
                    >
                      <OrderList
                        :cartStore="cartStore"
                        :id="c"
                        v-if="cart.data.value[c]"
                        @remove-item="(v) => cartStore.removePureItem(c)"
                        :data="cart.data.value[c]"
                        @quantity-value-change="(v) => cartStore.updateQuantity(c, v)"
                      />
                    </div>
                  </template>
                  <template v-else>
                    <div class="bg-[#bdbdbd] w-full h-full flex justify-center items-center">
                      <Icon
                        icon="mdi:cart-off"
                        height="none"
                        :style="{ height: '60px', width: '60px', color: 'white' }"
                      />
                    </div>
                  </template>
                </div>
              </VMenu>
            </div>
            <Divider class="!mb-0" />
            <div class="font-bold py-2 cart-result px-1 relative">
              <div
                v-if="cart.totalItems.value > 0"
                class="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <div class="flex gap-x-2">
                  <button
                    @click="isDialogViewOrderOpen = true"
                    class="btn-view-order text-white px-1.5 bg-green trello-shadow flex rounded-full h-[35px] w-[35px] items-center border border-white border-solid border-2 transition-all hover:scale-125"
                  >
                    <Icon
                      icon="lsicon:view-filled"
                      height="none"
                      :style="{ width: '35px', height: '35px' }"
                    />
                  </button>
                  <button
                    @click="isBillPaperDialogOpen = true"
                    class="btn-view-order text-white px-1.5 bg-red-500 trello-shadow flex rounded-full h-[35px] w-[35px] items-center border border-white border-solid border-2 transition-all hover:scale-125"
                  >
                    <Icon
                      icon="mingcute:bill-2-fill"
                      height="none"
                      :style="{ width: '35px', height: '35px' }"
                    />
                  </button>
                  <button
                    @click="isOrderAdditionDialogOpen = true"
                    class="btn-view-order text-white px-1.5 bg-yellow-400 trello-shadow flex rounded-full h-[35px] w-[35px] items-center border border-white border-solid border-2 transition-all hover:scale-125"
                  >
                    <Icon
                      icon="lets-icons:comment-fill"
                      height="none"
                      :style="{ width: '35px', height: '35px' }"
                    />
                  </button>
                </div>
              </div>

              <div class="text-lg flex">
                <span class="grow">Sub Total</span>
                <span>
                  {{ feature.currencySymbol.value }}
                  {{ cart.totalPrice.value.toLocaleString() }}</span
                >
              </div>
              <!-- <div class="text-lg flex">
                <span class="grow">Vat ({{ feature.laoVat.value * 100 }} %)</span>
                <span>
                  {{ feature.currencySymbol.value }}
                  {{ (cart.totalPrice.value * feature.laoVat.value).toLocaleString() }}</span
                >
              </div> -->
              <div class="text-lg flex">
                <span class="grow">Total</span>
                <span>
                  {{ feature.currencySymbol.value }}
                  {{
                    (
                      cart.totalPrice.value +
                      cart.totalPrice.value * feature.laoVat.value
                    ).toLocaleString()
                  }}</span
                >
              </div>
              <div class="text-lg flex text-green-500">
                <span class="grow">Paid amount</span>
                <span>
                  {{ feature.currencySymbol.value }}
                  {{ paidAmount.toLocaleString() }}</span
                >
              </div>
              <div class="text-lg flex">
                <span class="grow">Change</span>
                <span
                  :class="{
                    'text-[var(--default-failed)]': !(change >= 0),
                    'text-[var(--default-success)]': change >= 0,
                  }"
                >
                  {{ feature.currencySymbol.value }}
                  {{ change.toLocaleString() }}</span
                >
              </div>
            </div>
            <div class="calculator">
              <Calculator v-model.toString="basePaidAmount" />
              <LakBill
                @select-bill="(v) => (basePaidAmount = (Number(basePaidAmount) + v).toString())"
              />
            </div>

            <ConfirmPopup group="pay">
              <template #container="{ message, acceptCallback, rejectCallback }">
                <div class="rounded p-4">
                  <span>{{ message.message }}</span>
                  <div class="flex items-center gap-2 mt-4">
                    <Button
                      label="Confirm"
                      @click="acceptCallback"
                      size="small"
                      severity="success"
                    ></Button>
                    <Button
                      label="Cancel"
                      outlined
                      @click="rejectCallback"
                      severity="secondary"
                      size="small"
                      text
                    ></Button>
                  </div>
                </div>
              </template>
            </ConfirmPopup>
            <button
              class="bg-[var(--default-success)] py-2 mt-2 px-2 w-auto rounded text-white flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
              :class="{
                'pointer-events-none !opacity-50': !isAllowedToOrder,
              }"
              v-bind="{
                ...(isAllowedToOrder && {
                  onClick: (e) => requirePayConfirmation(e),
                }),
              }"
            >
              <template v-if="payLoading">
                <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
              </template>
              <template v-else>{{
                `${statusField.value?.name}`.toLowerCase() === "success"
                  ? "Pay"
                  : _.capitalize(`${statusField.value?.name || "idle"}`)
              }}</template>
            </button>
            <ConfirmPopup group="clear" class="trello-shadow">
              <template #container="{ message, acceptCallback, rejectCallback }">
                <div class="rounded p-4">
                  <span>{{ message.message }}</span>
                  <div class="flex items-center gap-2 mt-4">
                    <Button
                      label="Confirm"
                      @click="acceptCallback"
                      size="small"
                      severity="danger"
                    ></Button>
                    <Button
                      label="Cancel"
                      outlined
                      @click="rejectCallback"
                      severity="secondary"
                      size="small"
                      text
                    ></Button>
                  </div>
                </div>
              </template>
            </ConfirmPopup>
            <button
              v-if="cart.orderRef.value"
              @click="requirePayConfirmation($event, true)"
              class="bg-yellow-600 py-2 mt-2 px-2 w-auto rounded text-white flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
            >
              Cancel
            </button>
            <button
              v-if="cart.totalItems.value > 0"
              @click="requireClearConfirmation($event)"
              class="bg-[var(--default-failed)] py-2 mt-2 px-2 w-auto rounded text-white flex justify-center items-center opacity-90 hover:opacity-100 transition-opacity"
            >
              Clear
            </button>
          </div>
        </div>
      </Drawer>
      <Dialog
        v-model:visible="isDialogViewOrderOpen"
        :style="{ width: `600px` }"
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
          <div class="title font-bold text-lg">Orders</div>
          <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
            <div class="wrapper p-3 rounded-full bg-[#7A8191] flex st-shadow">
              <Icon
                icon="lets-icons:order"
                height="none"
                :style="{ width: '24px', height: '24px', color: `white` }"
              />
            </div>
          </div>
        </template>
        <template #default>
          <div class="pt-2 order-list-dialog">
            <div v-for="(c, i) in Object.keys(cart?.data.value)" :key="i" class="cart-item mt-4">
              <OrderList
                :cartStore="cartStore"
                :id="c"
                v-if="cart.data.value[c]"
                @remove-item="cartStore.removePureItem(c)"
                :data="cart.data.value[c]"
                @quantity-value-change="(v) => cartStore.updateQuantity(c, v)"
              />
            </div>
            <Divider class="!mb-0" />
            <div class="font-bold py-2 cart-result px-1 relative">
              <div class="text-lg flex">
                <span class="grow">Total</span>
                <span>
                  {{ feature.currencySymbol.value }}
                  {{ cart.totalPrice.value.toLocaleString() }}</span
                >
              </div>
              <div class="text-lg flex">
                <span class="grow">Paid amount</span>
                <span>
                  {{ feature.currencySymbol.value }}
                  {{ paidAmount.toLocaleString() }}</span
                >
              </div>
              <div class="text-lg flex">
                <span class="grow">Change</span>
                <span
                  :class="{
                    'text-[var(--default-failed)]': !(change >= 0),
                    'text-[var(--default-success)]': change >= 0,
                  }"
                >
                  {{ feature.currencySymbol.value }}
                  {{ change.toLocaleString() }}</span
                >
              </div>
            </div>
          </div>
        </template>
      </Dialog>
      <Dialog
        @show="
          () => {
            tableField.update('options', tableSelectors);
          }
        "
        v-model:visible="isOrderAdditionDialogOpen"
        :style="{ width: `600px` }"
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
          <div class="title font-bold text-lg">Order addition</div>
          <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
            <div class="wrapper p-3 rounded-full bg-[#7A8191] flex st-shadow">
              <Icon
                icon="lets-icons:order"
                height="none"
                :style="{ width: '24px', height: '24px', color: `white` }"
              />
            </div>
          </div>
        </template>
        <template #default>
          <div class="pt-2 order-addition-dialog pb-4">
            <DynamicForm
              :fieldList="[
                descriptionField,
                ...(cart.orderRef.value ? [] : [statusField]),
                tableField.value.value,
                paymentTypeField,
              ]"
              @input-change="handleOrderAdditionFieldsChange"
              :dynamicFormLayoutAttrs="{
                class: `grid grid-cols-2 gap-3 md-grid-cols-2 md:gap-x-3`,
              }"
            >
            </DynamicForm>
          </div>
        </template>
      </Dialog>
      <Dialog
        v-model:visible="isBillPaperDialogOpen"
        :style="{ width: `460px` }"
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
          <div class="title font-bold text-lg">Bill paper</div>
          <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
            <div class="wrapper p-3 rounded-full bg-[#7A8191] flex st-shadow">
              <Icon
                icon="mingcute:bill-2-fill"
                height="none"
                :style="{ width: '24px', height: '24px', color: `white` }"
              />
            </div>
          </div>
        </template>
        <template #default>
          <div class="pt-6 bill-paper-dialog pb-4">
            <BillPaper
              :orderRef="orderRef"
              :data="Object.values(cart.data.value)"
              :total-items="cart.totalItems.value"
              :total-price="cart.totalPrice.value"
              :paid-amount="paidAmount"
            />
          </div>
        </template>
      </Dialog>
      <div
        class="flex flex-col h-full bg-white relative"
        :class="{ 'p-4': isFullscreen }"
        id="orders"
      >
        <div class="management-breadcrumb mb-4">
          <Breadcrumb :breadcrumbList />
        </div>
        <div class="overflow-auto">
          <div
            class="grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-4 2xl-grid-cols-6 md:gap-x-3 mb-4"
          >
            <button
              @click="
                router.push(`/management/product-stocks/${route.params.pid}/${route.params.sid}`)
              "
              class="p-2 text-center w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid hover:text-green-700 hover:border-green-500 transition-all"
            >
              Manage product stocks
            </button>
            <button
              @click="router.push(`/management/orders/${route.params.pid}/${route.params.sid}`)"
              class="p-2 text-center w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid hover:text-green-700 hover:border-green-500 transition-all"
            >
              Manage orders
            </button>
            <button
              @click="router.push(`/management/tables/${route.params.pid}/${route.params.sid}`)"
              class="p-2 text-center w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid hover:text-green-700 hover:border-green-500 transition-all"
            >
              Manage tables
            </button>
            <button
              @click="router.push(`/view-tables/${route.params.pid}/${route.params.sid}`)"
              class="p-2 text-center w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid hover:text-green-700 hover:border-green-500 transition-all"
            >
              View tables
            </button>
          </div>
          <div class="category flex gap-x-2 mb-2">
            <button
              v-for="(cs, i) in categorySelectors"
              :key="i"
              class="border border-solid h-[80px] w-[100px] p-2 rounded flex flex-col justify-center"
              @click="handleCategoryFilters(cs.id.toString(), 'base_product.product_category_id')"
              :class="[
                cs.id.toString() === dataTableFilters.value.value.category_id
                  ? 'border-green text-green-600'
                  : 'border-gray-300',
              ]"
            >
              <div v-if="cs.name.toLowerCase().includes('elec')">
                <Icon
                  icon="mdi:electricity"
                  height="none"
                  :style="{ width: '40px', height: '40px' }"
                />
              </div>
              <div v-else-if="cs.name.toLowerCase().includes('food')">
                <Icon icon="ep:food" height="none" :style="{ width: '40px', height: '40px' }" />
              </div>
              <div v-else>
                <Icon
                  icon="material-symbols:category-outline"
                  height="none"
                  :style="{ width: '40px', height: '40px' }"
                />
              </div>
              <div class="carousel__category__title">{{ cs.name }}</div>
            </button>
          </div>

          <div class="productType flex gap-x-2 my-2">
            <button
              v-for="(cs, i) in productTypeSelectors"
              :key="i"
              class="border border-solid h-[80px] w-[100px] p-2 rounded flex flex-col justify-center bg-white"
              @click="handleProductTypeFilters(cs.id.toString(), 'base_product.product_type_id')"
              :class="[
                cs.id.toString() === dataTableFilters.value.value.product_type_id
                  ? 'border-green text-green-600'
                  : 'border-gray-300',
              ]"
            >
              <div class="carousel__product_type__title">
                {{ _.capitalize(cs.name) }}
              </div>
            </button>
          </div>

          <div class="global-search mb-2 p-1 flex gap-x-2">
            <InputGroup class="max-h-[40px] max-w-[500px]">
              <InputText
                placeholder="Search"
                v-model:model-value="globalSearch"
                @keyup.enter="handleGlobalSearch"
                @input="handleGlobalSearchOnInput"
              />
              <InputGroupAddon
                class="!p-0 !bg-[#f7a10e] !min-w-[3.5rem] hover:!bg-[#e9970b] transition-all overflow-hidden"
              >
                <button
                  class="flex w-full h-full items-center justify-center text-white bg-[#EEF2F6]"
                  @click.prevent="handleGlobalSearch"
                >
                  <Icon icon="fa-solid:search" class="text-black" />
                </button>
              </InputGroupAddon>
            </InputGroup>
            <OverlayBadge :value="Object.values(cart.data.value).length" severity="danger">
              <button
                @click="drawerSelectionVisible = !drawerSelectionVisible"
                class="btn-view-order text-white px-1.5 bg-green trello-shadow flex rounded-full h-[35px] w-[35px] items-center border-white border-solid border-2 transition-all hover:scale-125"
              >
                <Icon
                  icon="lets-icons:order"
                  height="none"
                  :style="{ width: '40px', height: '40px' }"
                />
              </button>
            </OverlayBadge>
            <OverlayBadge :value="orderPendingData.length" severity="danger">
              <button
                @click="toggleHelpOP"
                class="btn-view-order text-white px-1.5 bg-yellow trello-shadow flex rounded-full h-[35px] w-[35px] items-center border-white border-solid border-2 transition-all hover:scale-125"
              >
                <Icon
                  icon="ic:outline-pending-actions"
                  height="none"
                  :style="{ width: '40px', height: '40px' }"
                />
              </button>
            </OverlayBadge>
          </div>

          <div class="orders overflow-auto p-1 flex flex-col min-h-[250px]">
            <div
              ref="fullScreenRef"
              class="bg-white lg-col-span-2 xl-col-span-3 order-menu md-overflow-unset lg-overflow-auto flex flex-col relative"
            >
              <button
                @click="toggle"
                class="m-2 flex absolute right-1/2 trello-shadow rounded border border-solid border-white -translate-1/2 bg-white z-9000 transition-all hover:scale-125"
                :class="{ 'top-[12%]': isFullscreen, 'top-[25%]': !isFullscreen }"
              >
                <div class="flex bg-gray-600 p-1 rounded">
                  <Icon
                    icon="icons8:resize-four-directions"
                    height="none"
                    :style="{ width: '24px', height: '24px', color: 'white' }"
                  />
                </div>
              </button>
              <template v-if="isFullscreen">
                <div class="global-search mb-2 p-1">
                  <InputGroup class="max-h-[40px] max-w-[500px]">
                    <InputText
                      placeholder="Search"
                      v-model:model-value="globalSearch"
                      @keyup.enter.prevent="handleGlobalSearch"
                    />
                    <InputGroupAddon
                      class="!p-0 !bg-[#f7a10e] !min-w-[3.5rem] hover:!bg-[#e9970b] transition-all overflow-hidden"
                    >
                      <button
                        class="flex w-full h-full items-center justify-center text-white bg-[#EEF2F6]"
                        @click.prevent="handleGlobalSearch"
                      >
                        <Icon icon="fa-solid:search" class="text-black" />
                      </button>
                    </InputGroupAddon>
                  </InputGroup>
                </div>
              </template>
              <div
                v-if="rowStatus === 'loading'"
                class="mt-2 h-full flex items-center justify-center"
              >
                <Spinner01 />
              </div>
              <div
                class="order-menu-wrapper"
                v-if="rowStatus !== 'loading' && rowStatus === 'found'"
              >
                <div
                  class="order-card main grid gap-3 md:gap-3 p-[2px] grid-cols-1 xs-grid-cols-2 sm-grid-cols-3 md-grid-cols-4 lg-grid-cols-5 xl-grid-cols-6 2xl-grid-cols-8"
                >
                  <div v-for="(ps, i) in data" :key="i">
                    <OrderCard
                      :data="ps"
                      :active-quantity="cartStore.getActiveQuantity(ps)"
                      @update-quantity="handleUpdateQuantity"
                      @add-item="handleAddItem"
                      @remove-item="handleRemoveItem"
                      @add-product-extra-option="handleAddingProductExtraOptions"
                      :is-added="cartStore.getActiveQuantity(ps) > 0"
                      :cartStore="cartStore"
                    />
                  </div>
                </div>
              </div>
              <div class="mt-2 flex flex-col grow" v-if="rowStatus === 'not found'">
                <DataNotFound class="my-auto" />
                <TriDot />
              </div>
              <div class="pagination mt-4">
                <EllipsisPagination
                  @on-page-change="handlePaginationChange"
                  :currentPage="dataTableFilters.value.value.current_page"
                  :totalPages="
                    Math.ceil((dataLength ? dataLength : 0) / dataTableFilters.value.value.limit)
                  "
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
    <template v-if="myShop !== undefined && Object.keys(myShop || {}).length === 0">
      <DataNotFound />
    </template>
  </PreLoad>
</template>
<style></style>
