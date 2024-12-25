<script setup lang="ts">
import type { MenuItemSideBarProps } from "@/types/props/sidebar";
import MenuItemSideBar from "./MenuItemSideBar.vue";
import type Menu from "@/interfaces/models/menu.model";

type MenuListSideBarProps = {
  menuList: Menu[];
};

defineProps<MenuListSideBarProps>();

const emis = defineEmits(["toggleMenuItem"]);

function handleToggleMenuItem(id: number) {
  emis("toggleMenuItem", id);
}
</script>

<template>
  <ul class="menu-list-sidebar px-[5px]">
    <li v-for="menu in menuList" :key="menu.id">
      <MenuItemSideBar v-bind="menu" @toggle-menu-item="handleToggleMenuItem" />
    </li>
  </ul>
</template>
