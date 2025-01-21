<script setup lang="ts">
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import { generateBreadcrumb } from "~/utils/feature";
import GoToCard from "~/views/cards/GoToCard.vue";

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "ຫນ້າຫຼັກ", url: "/management" },
  ]),
);

const goToCards = ref([
  { title: "ການຈັດການຂອງຂ້ອຍ", url: "/management" },
  { title: "test", url: "/management", bgColor: "var(--default-failed)" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management", bgColor: "#4796ff" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
  { title: "test", url: "/management" },
]);
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <div class="home overflow-auto p-1 h-full">
      <div class="go-to-cards">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          <div v-for="(card, index) in goToCards" :key="index">
            <GoToCard v-bind="card" />
          </div>
        </div>
      </div>
    </div>
  </PreLoad>
</template>
