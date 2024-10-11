<script setup lang="ts">
import { sideBarMenuList2 } from "@/constants/sidebar.constant";
import type { MenuItemSideBarProps } from "@/types/props/sidebar";
import { computed, provide, ref } from "vue";
import MenuListSideBar from "../sidebar/MenuListSideBar.vue";
import { Icon } from "@iconify/vue";
import type Menu from "~/interfaces/models/menu.model";
import type Response from "~/interfaces/models/response.model";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";


const menuList = ref<Menu[]>([]);

const { data: menuData } = await useFetch<Response<Menu[]>>(
  apiBaseUrl + apiPath.menu.getAll,
  {
    credentials: "include",
    ignoreResponseError: true,
    method: "get",
    onResponse(data){
      menuList.value = generateMenu(data.response._data.data);
    }
  },
);


const isLeftSideBarExpanded = ref<boolean>(false);

provide("left-side-bar", {
  toggleMenuItem: (id: string) => {},
  toggleLeftSideBar: () => {
    isLeftSideBarExpanded.value = !isLeftSideBarExpanded.value;
  },
  isLeftSideBarExpanded,
});

function handleToggleMenuItem(menuList: Menu[], id: number) {
  menuList.forEach((item)=> {
    if(item.id === id){
        item.isToggle = !item.isToggle;
    }else{
      if(item.list){
        handleToggleMenuItem(item.list, id);
      }
    }
  })
}

const title = computed(() => (!isLeftSideBarExpanded.value ? "Mock up" : "M"));
</script>

<template>
  <div
    class="left-side-bar w-full h-full bg-[#232E42] relative transition transition-all"
    :class="[isLeftSideBarExpanded ? 'w-[45px] min-w-[45px]' : 'w-[250px] min-w-[250px]']"
  >
    <div
      class="left-side-bar-resize-wrapper absolute right-0 top-[50%] translate-x-1/2 translate-y-1/2 z-100"
    >
      <button
        @click="isLeftSideBarExpanded = !isLeftSideBarExpanded"
        class="left-side-bar-resize-btn p-2 bg-white rounded-full flex st-shadow border-1 border-solid border-[#d5d5d5] hover:scale-130 transition-all"
      >
        <Icon
          :icon="`${isLeftSideBarExpanded ? 'fa-solid:angle-right' : 'fa-solid:angle-left'}`"
          height="none"
          :style="{ width: '24px', height: '24px' }"
        ></Icon>
      </button>
    </div>
    <div
      class="left-side-bar-header text-white h-[40px] flex items-center justify-center font-bold mb-1 whitespace-nowrap"
      :class="{ 'text-lg': isLeftSideBarExpanded }"
    >
      {{ title }}
    </div>
    <div class="left-side-bar-menu">
      <MenuListSideBar :menuList @toggleMenuItem="(id) => handleToggleMenuItem(menuList, id)" />
    </div>
  </div>
</template>
