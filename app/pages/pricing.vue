<script setup lang="tsx">
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import { useFullscreen } from "@vueuse/core";
import _ from "lodash";
import Button from "primevue/button";
import Dialog from "primevue/dialog";
import Breadcrumb from "~/components/Breadcrumb.vue";
import DataNotFound from "~/components/DataNotFound.vue";
import DynamicForm from "~/components/form/DynamicForm.vue";
import SwtichInput from "~/components/input/SwtichInput.vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import PreLoad from "~/components/PreLoad.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import TriDot from "~/components/TriDot.vue";
import { apiPath } from "~/constants/api.constant";
import type Category from "~/interfaces/models/category.model";
import { type Order } from "~/interfaces/models/order.model";
import type Pricing from "~/interfaces/models/pricing.model";
import type ProductExtraOption from "~/interfaces/models/productExtraOption.model";
import type ProductStock from "~/interfaces/models/productStock.model";
import type Response from "~/interfaces/models/response.model";
import type ShopTracking from "~/interfaces/models/ShopTracking.model";
import { buyPackageSchema } from "~/schemas/package.schema";
import { useAuthStore } from "~/store/auth";
import { useCartStore } from "~/store/cart";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import type { DynamicField } from "~/types/field";
import PricingCard from "~/views/PricingCard.vue";

const route = useRoute();

const preAuthStore = usePreAuthStore();
const preAuth = storeToRefs(preAuthStore);

const featureStore = useFeatureStore();
const feature = storeToRefs(featureStore);

const cartStore = useCartStore();

const authStore = useAuthStore();

const cart = storeToRefs(cartStore);

const { addToast } = useToast();

const { $shopFetch, $viewport } = useNuxtApp();

const orderRef = ref(generateOrderRef("PP"));

const rowStatus = ref<RowStatus>("idle");

const globalSearch = ref("");

const pricingData = ref<Pricing[]>([]);
const data = ref<Pricing[]>([]);
const originalData = ref<Pricing[]>([]);
const dataLength = ref(0);
const orderPendingData = ref<Order[]>([]);
const orderPendingRef = ref<any>(null);

const {
  value: dataTableFilters,
  update: updateDataTableFilters,
  nonUndefinedValue: nonUndefinedDataTableFilters,
  reset: resetDataTableFilters,
} = useRefRef<any>({
  name: "data_table_filters",
  limit: 300,
  filter_global: undefined as undefined | string,
  current_page: 1,
  offset: undefined as undefined | number,
  category_id: "" as string,
});

function sortData(v: Pricing[], sorts: any) {
  return dynamicMultiSort(v, []);
}

const myShop = ref<ShopTracking>();

const {
  data: myShopData,
  status: myShopDataStatus,
  refresh: myShopRefresh,
} = useAsyncData(`myShop:${dataTableFilters.value}`, () =>
  $shopFetch<Response<ShopTracking[]>>(apiPath.shop.main, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
      filter_equal_by_shop_id: route.params.sid,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      myShop.value = data.response._data.data?.[0];
    },
    onRefresh() {
      myShopRefresh();
    },
  }),
);

function mutateData(v: Pricing[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.limit
      ? index + 1 + (dataTableFilters.value.current_page - 1) * dataTableFilters.value.limit
      : index + 1,
    readable_price: formatNumber(value.price),
    duration_type: describeDays(value.duration_days).toLowerCase().includes("year")
      ? "yearly"
      : "monthly",
    can_delete_row: true,
  }));
}

function globalFilter(data: Pricing[], inputValue: string) {
  const search = inputValue.toLowerCase();
  return data.filter((item) => JSON.stringify(item).toLowerCase().includes(search));
}

function specificFilter(data: Pricing[], inputValue: string, path: string) {
  const search = inputValue.toLowerCase();
  return data.filter((item) =>
    JSON.stringify(getNestedValue(item, path)).toLowerCase().includes(search),
  );
}

function filter(data: Pricing[]) {
  return dynamicFilter(data, []);
}

function handleFilters(inputValue: string, path: string) {
  const filterGlobalValue = globalSearch.value;
  updateDataTableFilters("current_page", 1);
  updateDataTableFilters("offset", undefined);

  const baseFilteredOriginalData = globalFilter(filter(originalData.value), filterGlobalValue);

  if (dataTableFilters.value.category_id !== inputValue) {
    const filteredOriginalData = specificFilter(
      baseFilteredOriginalData,
      inputValue,
      "base_product.product_category_id",
    );
    data.value = fullOptionFilter(filteredOriginalData);
    dataLength.value = filteredOriginalData.length;
    updateDataTableFilters("category_id", inputValue);
  } else {
    data.value = fullOptionFilter(baseFilteredOriginalData);
    dataLength.value = baseFilteredOriginalData.length;
    updateDataTableFilters("category_id", "");
  }

  if (data.value.length > 0) {
    rowStatus.value = "found";
  } else {
    rowStatus.value = "not found";
  }
}

function fullOptionFilter(data: Pricing[]) {
  return fetchPaginatedData(
    sortData(data || [], {}),
    dataTableFilters.value.current_page,
    dataTableFilters.value.limit,
    dataTableFilters.value.limit === 1000,
  ).data;
}

watch(originalData, (v) => {
  dataLength.value = v.length;
});

watch(
  () => pricingData.value,
  (v) => {
    const result = specificFilter(
      globalFilter(mutateData(v || []), dataTableFilters.value.filter_global || ""),
      dataTableFilters.value.category_id,
      "base_product.product_category_id",
    );
    if (result.length > 0) {
      rowStatus.value = "found";
    } else {
      rowStatus.value = "not found";
    }
    data.value = fullOptionFilter(result);
    originalData.value = mutateData(v || []);
  },
);

onMounted(() => {
  handleSearchDataSubmit();
});

const categoryNameFilter = useRefRef<DynamicField>({
  name: "filter_by_category_name",
  type: "string",
  label: "Category name",
  value: "",
  inputAttributes: {
    placeholder: "Fill in a field",
    class: "h-[40px]",
  },
});

const { data: baseCategorySelectors, refresh: refreshCategorySelector } = useAsyncData(`opc`, () =>
  $shopFetch<Response<Category[]>>(apiPath.category.main, {
    query: {
      filter_equal_by_shop_package_payment_id: route.params.pid,
    },
    onRefresh() {
      refreshCategorySelector();
    },
    ignoreResponseError: true,
  }),
);

const categorySelectors = computed(() => {
  return baseCategorySelectors.value?.data?.map((v) => ({ id: v.id, name: v.name })) || [];
});

async function handleSearchDataSubmit() {
  rowStatus.value = "loading";
  dataLength.value = 0;

  function handleResponse(res: any) {
    if (res.status === 200) {
      pricingData.value = res.data || [];
    } else {
      addToast(JSON.stringify(res.errors), "error");
      rowStatus.value = "not found";
    }
  }

  function handleOrderPendingResponse(res: any) {
    orderPendingData.value = res.data || [];
  }

  try {
    const res = await $shopFetch<Response<Pricing[]>>(apiPath.pricing.main, {
      ignoreResponseError: true,
      method: "GET",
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

const breadcrumbList = computed(() =>
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    {
      name: `pricing`,
      url: `/pricing`,
    },
  ]),
);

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

const payLoading = ref(false);
const payConfirm = useConfirm();

const isDialogViewOrderOpen = ref(false);
const isOrderAdditionDialogOpen = ref(false);
const isBillPaperDialogOpen = ref(false);

function handleCategorySearch(name: string) {
  const baseFilterCategoryNames: string[] =
    dataTableFilters.value.filter_in_by_category_name?.split(",") || [];
  const nameIndex = baseFilterCategoryNames.indexOf(name);
  if (nameIndex !== -1) {
    baseFilterCategoryNames.splice(nameIndex, 1);
  } else {
    baseFilterCategoryNames.push(name);
  }

  updateDataTableFilters("offset", undefined);

  updateDataTableFilters(
    "filter_in_by_category_name",
    baseFilterCategoryNames.length > 0 ? baseFilterCategoryNames.join(",") : undefined,
  );
}

function handleTypeSearch(name: string) {
  const baseFilterTypeNames: string[] =
    dataTableFilters.value?.filter_in_by_type_name?.split(",") || [];
  const nameIndex = baseFilterTypeNames.indexOf(name);
  if (nameIndex !== -1) {
    baseFilterTypeNames.splice(nameIndex, 1);
  } else {
    baseFilterTypeNames.push(name);
  }

  updateDataTableFilters("offset", undefined);

  updateDataTableFilters(
    "filter_in_by_type_name",
    baseFilterTypeNames.length > 0 ? baseFilterTypeNames.join(",") : undefined,
  );
}

function handleGlobalSearch(e: any) {
  const filterGlobalValue = globalSearch.value;
  const filteredCategoryId = dataTableFilters.value.category_id;
  updateDataTableFilters("current_page", 1);
  updateDataTableFilters("offset", undefined);
  updateDataTableFilters("filter_global", filterGlobalValue || undefined);

  const baseFilteredOriginalData = specificFilter(
    filter(originalData.value),
    filteredCategoryId,
    "base_product.product_category_id",
  );

  if (filterGlobalValue) {
    const filteredOriginalData = globalFilter(baseFilteredOriginalData, filterGlobalValue);
    data.value = fullOptionFilter(filteredOriginalData);
    dataLength.value = filteredOriginalData.length;
  } else {
    data.value = fullOptionFilter(baseFilteredOriginalData);
    dataLength.value = baseFilteredOriginalData.length;
  }

  if (data.value.length > 0) {
    rowStatus.value = "found";
  } else {
    rowStatus.value = "not found";
  }
}

function handleGlobalSearchOnInput(e: any) {
  if (rowStatus.value === "idle") return;
  globalSearch.value = e.target?.value || "";
  handleGlobalSearch(e);
}

function handleClearOrderPending() {
  cartStore.reset();
}

const fullScreenRef = ref<HTMLElement | null>(null);
const { isFullscreen, enter, exit, toggle } = useFullscreen(fullScreenRef);

const drawerSelectionVisible = ref(true);

watch(
  cart.data,
  (v) => {
    if (Object.values(v).length > 0) {
      drawerSelectionVisible.value = true;
    }
  },
  { deep: true },
);

const helpOp = ref();

const activePackage = computed(() => {
  return preAuth.activeUser?.value?.shop_package_payment;
});

const isPricingSwtichingOn = ref(false);
const isBuyingOnProcess = ref(false);
const isPricingDialogOpen = ref(false);
const activePricing = ref<Pricing>();
const action = ref("");

const descriptionField = useRefRef<DynamicField>({
  name: "description",
  type: "string",
  label: "Description",
  value: "",
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    placeholder: "Description",
    class: "h-[40px]",
  },
});

const walletField = useRefRef<DynamicField>({
  name: "sender",
  type: "pick-wallet",
  label: "Wallet",
  value: "",
  options: [],
  fieldControllerAttributes: {
    class: "col-span-full",
  },
  inputAttributes: {
    appendToBody: true,
    placeholder: "Wallet",
    label: "name",
  },
});

function handleBuyingPricingFieldsChange(e: any) {
  if (e.isNull === undefined) {
    descriptionField.update("value", e.value, e.name);
    walletField.update("value", e.value, e.name);
  } else {
    descriptionField.update("isNull", e.value, e.name);
    walletField.update("isNull", e.value, e.name);
  }
}

function handleBuyingPricingFieldsReset() {
  descriptionField.reset();
  walletField.reset();
}

async function handleBuyingPricingSubmit(e: any) {
  try {
    function handleResponse(res: any) {
      if (res.status === 200) {
        addToast("Buying the package successfully", "success");
        isPricingDialogOpen.value = false;
        updateDataTableFilters("offset", undefined);
        updateDataTableFilters("current_page", 1);
        dataTableFilters.value = {
          ...dataTableFilters.value,
        };
        authStore.fetchAuth({});
      } else {
        addToast(JSON.stringify(res.errors), "error");
      }
    }

    isBuyingOnProcess.value = true;
    const res = await $shopFetch<Response<any>>(
      action.value === "renew" ? apiPath.pricing.renew : apiPath.pricing.buy,
      {
        onRefresh(res: any) {
          handleResponse(res);
        },
        onFailed(res: any) {
          addToast(JSON.stringify(res._data?.errors), "error");
        },
        method: "POST",
        body: {
          shop_package_id: safeGet(() => activePricing.value?.id, undefined),
          description: safeGet(() => e.description, undefined),
          sender_account: safeGet(() => e.sender.wallet_name, undefined),
        },
      },
    );
    handleResponse(res);
  } finally {
    isBuyingOnProcess.value = false;
  }
}
function handleOnClickPricingCard(e: any, inputAction: string) {
  activePricing.value = e;
  isPricingDialogOpen.value = true;
  action.value = inputAction;
}
</script>
<template>
  <PreLoad>
    <Dialog
      v-model:visible="isPricingDialogOpen"
      @hide="handleBuyingPricingFieldsReset"
      :style="{ width: `900px` }"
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
        <div class="title font-bold text-lg">Pricing</div>
        <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
          <div class="wrapper p-3 rounded-full bg-[var(--default-bp-main-color)] flex st-shadow">
            <Icon
              icon="ri:box-3-fill"
              height="none"
              :style="{ width: '24px', height: '24px', color: `white` }"
            />
          </div>
        </div>
      </template>
      <template #default>
        <div
          class="pricing-details mt-2 flex-col gap-y-2 amazon-shadow border rounded py-2 px-4 max-w-[300px]"
        >
          <div class="font-bold text-lg">{{ _.capitalize(activePricing?.name) }}</div>
          <div>{{ activePricing?.description }}</div>
          <div>{{ describeDays(activePricing?.duration_days || 0) }}</div>
          <div>
            Sub total: {{ activePricing?.readable_price }} {{ featureStore.currencySymbol }}
          </div>
          <!-- <div>Vat: {{ featureStore.laoVat * 100 }} %</div> -->
          <div>
            Total:
            {{
              formatNumber(
                safeGet(() => activePricing?.price || 0, 0) +
                  safeGet(() => activePricing?.price || 0, 0) * featureStore.laoVat,
              )
            }}
            {{ featureStore.currencySymbol }}
          </div>
        </div>
        <DynamicForm
          :fieldList="[descriptionField.value.value, walletField.value.value]"
          :schema="buyPackageSchema"
          @input-change="handleBuyingPricingFieldsChange"
          @submit="handleBuyingPricingSubmit"
          :dynamicFormLayoutAttrs="{
            class: `grid grid-cols-2 gap-3 md-grid-cols-2 md:gap-x-3`,
          }"
        >
          <template #btn-submit>
            <Button label="Submit" type="submit" class="mt-3 w-full h-[40px]">
              <template v-if="isBuyingOnProcess">
                <Spinner01 :loader-attributes="{ class: `!w-[20px] !h-[20px] !bg-white` }" />
              </template>
              <template v-else>Confirm</template>
            </Button>
          </template>
        </DynamicForm>
      </template>
    </Dialog>
    <div
      class="flex flex-col h-full bg-white relative"
      :class="{ 'p-4': isFullscreen }"
      id="pricing"
    >
      <div class="management-breadcrumb mb-4">
        <Breadcrumb :breadcrumbList />
      </div>

      <div class="pricing overflow-auto p-1 flex flex-col min-h-[250px]">
        <!-- <OrderPending
          ref="orderPendingRef"
          class="mt-2"
          @handle-order-pending="handleOrderPending"
          @clear-order-pending="handleClearOrderPending"
        /> -->

        <div
          ref="fullScreenRef"
          class="bg-white lg-col-span-2 xl-col-span-3 order-menu md-overflow-unset lg-overflow-auto flex flex-col relative"
        >
          <div v-if="rowStatus === 'loading'" class="mt-2 h-full flex items-center justify-center">
            <Spinner01 />
          </div>
          <div
            class="order-menu-wrapper overflow-auto"
            v-if="rowStatus !== 'loading' && rowStatus === 'found'"
          >
            <div v-if="!!activePackage?.id" class="text-red-500 font-bold">
              *You've already paid
            </div>
            <div class="flex justify-center mb-3 gap-x-2">
              <span>Monthly</span>
              <SwtichInput v-model="isPricingSwtichingOn" />
              <span>Yearly <span class="font-extrabold text-green-500">off 15%</span></span>
            </div>

            <div
              class="order-card main overflow-auto grid gap-3 md:gap-3 p-[2px] grid-cols-1 sm-grid-cols-1 md-grid-cols-1 lg-grid-cols-3 xl-grid-cols-3 2xl-grid-cols-3"
            >
              <div
                v-for="(p, i) in data.filter(
                  (v) =>
                    v.duration_type === (isPricingSwtichingOn ? 'yearly' : 'monthly') &&
                    v.price > 0,
                )"
                :key="i"
              >
                <PricingCard
                  :data="p"
                  @on-click-pricing-card="(e) => handleOnClickPricingCard(e, 'new')"
                  @on-click-renew-pricing-card="(e) => handleOnClickPricingCard(e, 'renew')"
                />
              </div>
            </div>
          </div>
          <div class="mt-2 flex flex-col grow" v-if="rowStatus === 'not found'">
            <DataNotFound class="my-auto" />
            <TriDot />
          </div>
        </div>
      </div>
    </div>
  </PreLoad>
</template>
<style></style>
