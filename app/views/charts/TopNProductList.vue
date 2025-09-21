<script setup lang="ts">
import { computed } from "vue";
import type { Order } from "~/interfaces/models/order.model";

const props = defineProps<{
  data: Order[];
  top?: number; // default = 10
}>();

interface ProductWithExtras {
  name: string;
  quantity: number;
  extras: { name: string; quantity: number }[];
}

interface ProductWithExtras {
  name: string;
  quantity: number;
  extras: { name: string; quantity: number }[];
}

const topProducts = computed(() => {
  const productMap: Record<string, ProductWithExtras | undefined> = {};

  props.data?.forEach((order) => {
    order.order_items?.forEach((item) => {
      if (!item.product?.base_product?.name) return;

      const productName = item.product.base_product.name;

      productMap[productName] ??= {
        name: productName,
        quantity: 0,
        extras: [],
      };
      productMap[productName]!.quantity += item.quantity;

      item.order_item_extra_options?.forEach((extra) => {
        if (!extra.product_extra_option?.name) return;

        const extraName = extra.product_extra_option.name;

        const extraItem = productMap[productName]!.extras.find((e) => e.name === extraName);

        if (extraItem) {
          extraItem.quantity += item.quantity;
        } else {
          productMap[productName]!.extras.push({
            name: extraName,
            quantity: item.quantity,
          });
        }
      });
    });
  });

  return Object.values(productMap)
    .filter((p): p is ProductWithExtras => p !== undefined)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, props.top ?? 10);
});
</script>

<template>
  <div class="p-4 bg-white rounded-2xl shadow-md">
    <h2 class="text-xl font-bold mb-4">🏆 Top Selling</h2>
    <ul class="space-y-4">
      <li
        v-for="(product, index) in topProducts"
        :key="product.name"
        class="p-3 bg-gray-50 rounded-xl shadow-sm"
      >
        <!-- Main product -->
        <div class="flex items-center justify-between">
          <div class="flex items-center space-x-3">
            <span class="text-lg font-bold text-gray-700">#{{ index + 1 }}</span>
            <span class="font-medium text-gray-800">{{ product.name }}</span>
          </div>
          <span class="text-sm font-semibold text-blue-600"> {{ product.quantity }} sold </span>
        </div>

        <!-- Extras -->
        <ul v-if="product.extras.length" class="ml-10 mt-2 space-y-1">
          <li
            v-for="extra in product.extras"
            :key="extra.name"
            class="flex justify-between text-sm text-gray-600"
          >
            <span>↳ {{ extra.name }}</span>
            <!-- <span>{{ extra.quantity }}</span> -->
          </li>
        </ul>
      </li>
    </ul>
  </div>
</template>
