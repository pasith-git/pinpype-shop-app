<script setup lang="tsx">
import { Icon } from "@iconify/vue";
import InputText from "primevue/inputtext";
import { ref } from "vue";
import DataNotFound from "~/components/DataNotFound.vue";
import EllipsisPagination from "~/components/pagination/EllipsisPagination.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import { apiPath } from "~/constants/api.constant";
import type ProductStock from "~/interfaces/models/productStock.model";
import type Response from "~/interfaces/models/response.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import { useSideBarStore } from "~/store/sidebar";
import Spinner01 from "../loaders/Spinner01.vue";
import OrderCard from "~/views/OrderCard.vue";
import type { Order } from "~/interfaces/models/order.model";
import { useCartEditOrderStore } from "~/store/cartEditOrder";
import type ProductExtraOption from "~/interfaces/models/productExtraOption.model";
import Divider from "primevue/divider";
import OrderList from "~/views/OrderList.vue";

const sideBarStore = useSideBarStore();

const preAuthStore = usePreAuthStore();

const cartStore = useCartEditOrderStore();

const cart = storeToRefs(cartStore);


const featureStore = useFeatureStore();
const feature = storeToRefs(featureStore);

const preAuth = storeToRefs(preAuthStore);

const route = useRoute();

const { addToast } = useToast();

const { $shopFetch } = useNuxtApp();

const emit = defineEmits(["globalSearchSubmit"]);

const globalSearch = defineModel<any>("globalSearch");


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

const rowStatus = ref<RowStatus>("idle");
const productStockData = ref<ProductStock[]>([]);
const data = ref<ProductStock[]>([]);
const originalData = ref<ProductStock[]>([]);
const dataLength = ref(0);
const orderPendingData = ref<Order[]>([]);
const orderPendingRef = ref<any>(null);

const activeOrderDetails = defineModel<{ [key: string]: any; }>("activeOrderDetails", {default: () => {}});

const totalCountProductStocks = ref("");

function sortData(v: ProductStock[], sorts: any) {
  return dynamicMultiSort(v, []);
}

function mutateData(v: ProductStock[]) {
  return v.map((value, index) => ({
    ...value,
    no: dataTableFilters.value.limit
      ? index + 1 + (dataTableFilters.value.current_page - 1) * dataTableFilters.value.limit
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
    true,
  );
}

function filter(data: ProductStock[]) {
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

function fullOptionFilter(data: ProductStock[]) {
  return fetchPaginatedData(
    sortData(data || [], {}),
    dataTableFilters.value.current_page,
    dataTableFilters.value.limit,
    dataTableFilters.value.limit === 1000,
  ).data;
}

watch(cart.data, v => {
  activeOrderDetails.value = v;
  cartStore.change = cartStore.received_amount - cartStore.totalPrice;
}, {deep: true})

watch(originalData, (v) => {
  dataLength.value = v.length;
});

watch(
  () => productStockData.value,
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


async function handleSearchDataSubmit() {
  rowStatus.value = "loading";
  dataLength.value = 0;

  function handleResponse(res: any) {
    if (res.status === 200) {
      productStockData.value = res.data || [];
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

function handlePaginationChange(v: number) {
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

</script>
<template>
  <div class="w-full h-full">
    <div class="flex flex-col gap-y-4">
      <div class="products">
        <div class="flex gap-x-2">
          <InputGroup class="max-h-[40px] max-w-[500px]">
          <InputText placeholder="Search"             
            v-model:model-value="globalSearch"
            @keyup.enter="handleGlobalSearch"
            @input="handleGlobalSearchOnInput" />
          <InputGroupAddon
            class="!p-0 !bg-[#f7a10e] !min-w-[3.5rem] hover:!bg-[#e9970b] transition-all overflow-hidden">
            <button type="button" class="flex w-full h-full items-center justify-center text-white bg-[#EEF2F6]"
                     @click.prevent="handleGlobalSearch">
              <Icon icon="fa-solid:search" class="text-black" />
            </button>
          </InputGroupAddon>
        </InputGroup>
        <Button
        v-if="Object.keys(cart.data.value || {}).length > 0 && cartStore.status !== 'pending'"
            size="small"
            severity="danger"
        @click="cartStore.reset()"
          >
            <span>Clear</span>
          </Button>
        </div>
        <template v-if="rowStatus === 'loading'">
          <Spinner01 />
        </template>
        <template v-if="rowStatus === 'found'"">
          <div
            class=" product-items mt-4 grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-3 2xl-grid-cols-4
          2xl-grid-cols-4 md:gap-x-3">
              <div v-for="(ps, i) in data || []" :key="i">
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
        <div class="pt-2 order-list-dialog " v-if="Object.keys(cart?.data.value).length > 0">
                              <Divider/>
    <div v-for="(c, i) in Object.keys(cart?.data.value)" :key="i" class="cart-item mt-4 w-[500px]">
            <OrderList
              :cartStore="cartStore"
              :id="c"
              v-if="cart.data.value[c]"
              @remove-item="cartStore.removePureItem(c)"
              :data="cart.data.value[c]"
              @quantity-value-change="(v) => cartStore.updateQuantity(c, v)"
            />
          </div>
              </div>
              <div class="pagination mt-2">
          <EllipsisPagination
              :currentPage="dataTableFilters.current_page"
              :totalPages="Math.ceil((dataLength ? dataLength : 0) / dataTableFilters.limit)"
            />
      </div>
              <Divider/>
              <div class="total w-[500px]">
                 <div class="text-lg flex">
              <span class="grow">Sub Total</span>
              <span>
                {{ feature.currencySymbol.value }}
                {{ cart.totalPrice.value.toLocaleString() }}</span
              >
            </div>
            <div class="text-lg flex">
              <span class="grow">Vat ({{ feature.laoVat.value * 100 }} %)</span>
              <span>
                {{ feature.currencySymbol.value }}
                {{ (cart.totalPrice.value * feature.laoVat.value).toLocaleString() }}</span
              >
            </div>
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
            <div class="text-lg flex">
              <span class="grow">Paid amount</span>
              <span>
                {{ feature.currencySymbol.value }}
                 {{ cart.received_amount.value.toLocaleString() }}</span --
              >
            </div>
            <div class="text-lg flex">
              <span class="grow">Change</span>
              <span
                :class="{
                  'text-[var(--default-failed)]': !(cart.change.value >= 0),
                  'text-[var(--default-success)]': cart.change.value >= 0,
                }"
              >
                {{ feature.currencySymbol.value }}
                {{ cart.change.value.toLocaleString() }}</span
              >
            </div>
              </div>
      
</template>
<template v-if="rowStatus === 'not found'">
  <DataNotFound />
</template>
</div>
</div>
</div>
</template>
<style scoped>
.cell-tooltip {
  width: 100%;
  bottom: 0;
}

.pds:hover .cell-tooltip {
  visibility: visible;
  bottom: 70px;
  opacity: 1;
}
</style>
