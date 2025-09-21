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

// ✅ helper: check if date is today
function isToday(date: string | Date): boolean {
  const d = new Date(date);
  const today = new Date();
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  );
}

const topProducts = computed(() => {
  const productMap: Record<string, ProductWithExtras | undefined> = {};

  props.data
    ?.filter((order) => order.created_at && isToday(order.created_at)) // only today's orders
    .forEach((order) => {
      order.order_items?.forEach((item) => {
        if (!item.product?.base_product?.name) return;

        const productName = item.product.base_product.name;

        // --- main product ---
        productMap[productName] ??= {
          name: productName,
          quantity: 0,
          extras: [],
        };
        productMap[productName]!.quantity += item.quantity;

        // --- extras ---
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
    <h2 class="text-xl font-bold mb-4">🔥 Today's Top Selling</h2>

    <div class="flex space-x-4 overflow-x-auto pb-2">
      <div
        v-for="(product, index) in topProducts"
        :key="product.name"
        class="min-w-[200px] p-4 bg-gray-50 rounded-xl shadow-sm flex-shrink-0"
      >
        <!-- Main product -->
        <div class="flex items-center justify-between mb-2">
          <span class="text-lg font-bold text-gray-700">#{{ index + 1 }}</span>
          <span class="text-sm font-semibold text-blue-600"> {{ product.quantity }} sold </span>
        </div>
        <div class="font-medium text-gray-800">{{ product.name }}</div>

        <ul v-if="product.extras.length" class="mt-2 space-y-1 text-sm text-gray-600">
          <li v-for="extra in product.extras" :key="extra.name" class="flex justify-between">
            <span>↳ {{ extra.name }}</span>
            <span>{{ extra.quantity }}</span>
          </li>
        </ul>
      </div>
      <div v-if="topProducts.length === 0">...</div>
    </div>
  </div>
</template>
