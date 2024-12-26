<script setup lang="ts">
import type Menu from "@/interfaces/models/menu.model";
import MenuItemSideBar from "./MenuItemSideBar.vue";

type MenuListSideBarProps = {
  menuList: Menu[];
  isLeftSideBarExpanded: boolean;
};

defineProps<MenuListSideBarProps>();

const emis = defineEmits(["toggleMenuItem"]);

function handleToggleMenuItem(id: number) {
  emis("toggleMenuItem", id);
}
</script>

<template>
  <ul
    class="menu-list-sidebar py-[2px]"
    :class="{ 'flex flex-col items-center': isLeftSideBarExpanded }"
  >
    <li v-for="menu in menuList" :key="menu.id" class="flex mx-[5px]">
      <MenuItemSideBar v-bind="menu" @toggle-menu-item="handleToggleMenuItem" />
    </li>
  </ul>
</template>
