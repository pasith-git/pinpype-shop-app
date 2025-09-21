<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import _ from "lodash";
import InputGroup from "primevue/inputgroup";
import InputGroupAddon from "primevue/inputgroupaddon";
import InputText from "primevue/inputtext";
import DataNotFound from "~/components/DataNotFound.vue";
import PreLoad from "~/components/PreLoad.vue";
import type { RowStatus } from "~/components/table/DataTable.vue";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";
import type ProductStock from "~/interfaces/models/productStock.model";
import type Response from "~/interfaces/models/response.model";
import type ShopTracking from "~/interfaces/models/ShopTracking.model";
import { useFeatureStore } from "~/store/feature";
import type DataTableFilter from "~/types/dataTableFilter";
import { Icon } from "@iconify/vue";
import EllipsisPagination from "~/components/pagination/EllipsisPagination.vue";
import Popover from "primevue/popover";
import Dialog from "primevue/dialog";
import Divider from "primevue/divider";
import { toSafeString } from "~/utils/feature";

const { addToast } = useToast();

const { $shopFetch } = useNuxtApp();

const dataTableFilters = useRefRef<any>({
  name: "data_table_filters",
  limit: 34,
  filter_global: undefined as undefined | string,
  current_page: 1,
  offset: undefined as undefined | number,
  category_id: "" as string,
  product_type_id: "" as string,
});

const rowStatus = ref<RowStatus>("idle");

const featureStore = useFeatureStore();
const feature = storeToRefs(featureStore);

const globalSearch = ref("");

const route = useRoute();

const shop = ref<ShopTracking>();

const {
  data: shopData,
  status: shopDataStatus,
  refresh: shopRefresh,
} = useAsyncData(`owShop:${dataTableFilters.value}`, () =>
  $shopFetch<Response<ShopTracking>>(apiPath.features.owShop, {
    query: {
      filter_equal_by_shop_code: route.query.shop_code,
    },
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data: any) {
      shop.value = data.response._data.data;
    },
    onRefresh() {
      shopRefresh();
    },
  }),
);

const data = ref<ProductStock[]>([]);
const originalData = ref<ProductStock[]>([]);
const dataLength = ref(0);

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

  try {
    const res = await $shopFetch<Response<ProductStock[]>>(apiPath.features.owProduct, {
      query: {
        filter_equal_by_is_active: true,
        filter_equal_by_shop_code: route.query.shop_code,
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

function sortData(v: ProductStock[], sorts: any) {
  return dynamicMultiSort(v, []);
}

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

function handleGlobalSearch(e: any) {
  const filterGlobalValue = globalSearch.value;
  dataTableFilters.update("current_page", 1);
  dataTableFilters.update("filter_global", filterGlobalValue || undefined);
}

function handlePaginationChange(e: any) {
  dataTableFilters.update("current_page", e);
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

function handleGlobalSearchOnInput(e: any) {
  globalSearch.value = e.target?.value || "";
  handleGlobalSearch(e);
}

const shopDetailsOp = ref();

const toggleShopDetailsOP = (event) => {
  shopDetailsOp.value.toggle(event);
};

const isViewDialogOpen = ref(false);
const activeProduct = ref<ProductStock>();

function handleOnViewDialog(inputData: ProductStock) {
  activeProduct.value = inputData;
  isViewDialogOpen.value = true;
}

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
</script>
<template>
  <Dialog
    v-model:visible="isViewDialogOpen"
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
      <div class="title font-bold text-lg">{{ activeProduct?.base_product.name }}'s details</div>
      <div class="icon absolute top-0 left-[50%] translate-x-[-50%] translate-y-[-50%]">
        <div class="wrapper p-3 rounded-full bg-[#7A8191] flex st-shadow">
          <Icon
            icon="ri:product-hunt-fill"
            height="none"
            :style="{ width: '24px', height: '24px', color: `white` }"
          />
        </div>
      </div>
    </template>
    <template #default>
      <div>
        <div class="max-w-sm mx-auto">
          <div
            class="bg-white rounded-2xl shadow-md overflow-hidden hover:shadow-lg transition-shadow"
          >
            <div class="relative">
              <!-- <img
                :src="activeProduct?.product_image_path"
                :alt="activeProduct?.base_product.name"
                class="w-full h-48 object-cover"
              /> -->
            </div>

            <div class="p-4">
              <h3 class="text-lg font-semibold text-gray-800">
                {{ activeProduct?.base_product.name }}
              </h3>
              <p v-if="activeProduct?.description" class="text-sm text-gray-600 mt-1">
                {{ activeProduct?.description }}
              </p>

              <div class="mt-3">
                <span class="text-xl font-bold text-green-600">
                  {{ feature.currencySymbol.value }}
                  {{ activeProduct?.readable_price }}</span
                >
              </div>
            </div>
          </div>
        </div>
        <div class="mt-3">
          <div
            class="grid grid-cols-3 gap-1 md-grid-cols-3 md:gap-x-1 p-3"
            v-if="activeProduct?.product_galleries && activeProduct?.product_galleries.length > 0"
          >
            <div
              v-for="(pg, pgi) in activeProduct.product_galleries"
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
          <div v-else class="p-3 text-center">No gallery found</div>
        </div>
      </div>
    </template>
  </Dialog>
  <Popover ref="shopDetailsOp">
    <div class="w-fit p-2 mr-4 flex gap-y-2 max-w-[500px] overflow-auto">
      {{ shop?.description || "..." }}
    </div>
  </Popover>
  <div class="flex flex-col min-h-screen h-full bg-gray-50 text-gray-900">
    <!-- Header -->
    <header class="bg-white shadow">
      <nav class="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div
            class="w-10 h-10 bg-blue-500 text-white rounded-md flex items-center justify-center font-bold"
          >
            PP
          </div>
          <span class="font-semibold text-lg">Pinpype (beta v1.0)</span>
        </div>
        <NuxtLink
          :to="{ path: '/', query: { shop_code: route.query.shop_code } }"
          class="px-4 py-2 bg-blue-500 text-white rounded-md"
          >Home</NuxtLink
        >
      </nav>
    </header>

    <!-- Products grid -->
    <section id="products" class="py-16 flex-1 overflow-auto">
      <template v-if="shop !== undefined && Object.keys(shop).length > 0">
        <div class="max-w-7xl mx-auto px-6">
          <div class="flex items-center justify-between">
            <div class="flex gap-x-3">
              <h2 class="text-2xl font-bold">{{ _.capitalize(shop.name) }}</h2>
              <button
                @click="toggleShopDetailsOP"
                class="btn-view-details text-white px-2 bg-red-500 trello-shadow flex rounded-md items-center border-white border-solid border-2 transition-all hover:scale-125"
              >
                Details
              </button>
            </div>
          </div>

          <div class="category flex gap-x-2 overflow-auto my-4">
            <button
              v-for="(cs, i) in categorySelectors"
              :key="i"
              class="border border-solid h-[80px] w-[100px] p-2 rounded flex flex-col justify-center bg-white"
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
              <div class="carousel__category__title">
                {{ _.capitalize(cs.name) }}
              </div>
            </button>
          </div>

          <div class="productType flex gap-x-2 overflow-auto my-4">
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

          <div class="flex items-center justify-between mt-1">
            <p class="text-2xl">All Products</p>
          </div>

          <InputGroup class="max-h-[40px] mt-3">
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
          <Divider />
          <template v-if="data.length > 0">
            <div
              class="mt-6 grid gap-3 grid-cols-1 xs-grid-cols-2 sm-grid-cols-3 md-grid-cols-4 lg-grid-cols-5 xl-grid-cols-6 2xl-grid-cols-7"
            >
              <div v-for="p in data" :key="p.id" class="bg-white rounded-lg overflow-hidden shadow">
                <img
                  :src="
                    p.product_image_path
                      ? `${apiBaseUrl}${apiPath.image.read}/products?q=${p.id}/compressed_${p.product_image_path}`
                      : '/no image.png'
                  "
                  alt="Product image"
                  class="w-full h-35 object-fit"
                />
                <div class="p-4">
                  <h3 class="font-medium text-sm truncate">
                    {{ p.base_product.name }}
                  </h3>

                  <div class="mt-2 flex items-center justify-between">
                    <div class="text-sm font-semibold">
                      {{ feature.currencySymbol.value }}
                      {{ formatNumber(p.price) }}
                    </div>
                    <button
                      @click="handleOnViewDialog(p)"
                      class="px-3 py-1 text-xs bg-blue-500 text-white rounded"
                    >
                      View
                    </button>
                  </div>
                </div>
              </div>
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
          </template>
          <div v-else class="mt-10 text-center text-gray-500">
            <p class="text-lg">No products found 👀</p>
          </div>
        </div>
      </template>
      <template v-if="shop !== undefined && Object.keys(shop || {}).length === 0">
        <div class="mt-10 text-center text-gray-500">
          <p class="text-lg">No shop found 👀</p>
        </div>
      </template>
    </section>

    <footer class="bg-gray-800 text-gray-100 py-3">
      <div class="max-w-7xl mx-auto px-6 text-center">
        <h4 class="font-bold text-lg">Pinpype (beta v1.0)</h4>
        <div class="mt-6 text-gray-400 text-sm">
          © {{ new Date().getFullYear() }} Pinpype. All rights reserved.
        </div>
      </div>
    </footer>
  </div>
</template>
