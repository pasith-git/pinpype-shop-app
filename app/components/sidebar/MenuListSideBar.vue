<script setup lang="ts">
import type Menu from "@/interfaces/models/menu.model";
import MenuItemSideBar from "./MenuItemSideBar.vue";

type MenuListSideBarProps = {
  menuList: Menu[];
  isLeftSideBarExpanded: boolean;
};

const props = defineProps<MenuListSideBarProps>();

const emis = defineEmits(["toggleMenuItem", "navigateMenuItem"]);

function handleToggleMenuItem(id: number) {
  emis("toggleMenuItem", id);
}

function handleNavigateMenuItem(params) {
  emis("navigateMenuItem", params);
}
</script>

<template>
  <ul
    class="menu-list-sidebar py-[2px]"
    :class="{ 'flex flex-col items-center': isLeftSideBarExpanded }"
  >
    <li v-for="menu in menuList" :key="menu.id" class="flex mx-[5px]">
      <MenuItemSideBar
        v-bind="menu"
        @toggle-menu-item="handleToggleMenuItem"
        @navigate-menu-item="handleNavigateMenuItem"
      />
    </li>
  </ul>
</template>
