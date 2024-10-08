<script setup lang="ts">
import type { MenuItemSideBarProps } from "@/types/props/sidebar";
import MenuItemSideBar from "./MenuItemSideBar.vue";

type MenuListSideBarProps = {
  menuList: MenuItemSideBarProps[];
};

defineProps<MenuListSideBarProps>();

const emis = defineEmits(["toggleMenuItem"]);

function handleToggleMenuItem(id: string) {
  emis("toggleMenuItem", id);
}
</script>

<template>
  <ul class="menu-list-sidebar">
    <li v-for="menu in menuList" :key="menu.id">
      <MenuItemSideBar v-bind="menu" @toggle-menu-item="handleToggleMenuItem" />
    </li>
  </ul>
</template>
