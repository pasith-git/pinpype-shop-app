<template>
  <div class="grid grid-cols-3 gap-4 py-4">
    <button
      v-for="bill in bills"
      :key="bill"
      :class="[
        'text-white text-lg font-bold py-2 rounded-lg shadow-md transition-colors duration-200',
        billColor(bill),
      ]"
      @click="selectBill(bill)"
    >
      ₭{{ " " + bill.toLocaleString("en-US") }}
    </button>
  </div>
</template>

<script setup lang="ts">
const bills = [
  500, 1000, 2000, 5000, 10000, 20000, 50000, 100000, 1000000, 10000000, 100000000, 1000000000,
];
const emits = defineEmits(["selectBill"]);

const billColor = (amount: number) => {
  switch (amount) {
    case 500:
      return "bg-red-500 hover:bg-red-600";
    case 1000:
      return "bg-orange-500 hover:bg-orange-600";
    case 2000:
      return "bg-yellow-500 hover:bg-yellow-600 text-black";
    case 5000:
      return "bg-green-500 hover:bg-green-600";
    case 10000:
      return "bg-teal-500 hover:bg-teal-600";
    case 20000:
      return "bg-blue-500 hover:bg-blue-600";
    case 50000:
      return "bg-indigo-500 hover:bg-indigo-600";
    case 100000:
      return "bg-purple-500 hover:bg-purple-600";
    case 1000000:
      return "bg-pink-500 hover:bg-pink-600";
    case 10000000:
      return "bg-rose-500 hover:bg-rose-600";
    case 100000000:
      return "bg-amber-700 hover:bg-amber-800";
    case 1000000000:
      return "bg-gray-800 hover:bg-gray-900";
    default:
      return "bg-gray-300 text-black";
  }
};
const selectBill = (amount: number) => {
  emits("selectBill", amount);
};
</script>
