<script setup lang="ts">
import type Menu from "@/interfaces/models/menu.model";
import { Icon } from "@iconify/vue";
import { provide, ref } from "vue";
import { useSideBarStore } from "~/store/sidebar";
import Spinner01 from "../loaders/Spinner01.vue";
import MenuListSideBar from "../sidebar/MenuListSideBar.vue";
import Tooltip from "../tooltips/Tooltip.vue";

const sideBarStore = useSideBarStore();

const { menus: menuList, loading } = storeToRefs(sideBarStore);

onMounted(() => {
  if (menuList.value.length === 0) {
    sideBarStore.fetchSideBar();
  }
});

const isLeftSideBarExpanded = ref<boolean>(false);

provide("left-side-bar", {
  toggleMenuItem: (id: string) => {},
  toggleLeftSideBar: () => {
    isLeftSideBarExpanded.value = !isLeftSideBarExpanded.value;
  },
  isLeftSideBarExpanded,
});

function handleToggleMenuItem(menuList: Menu[], id: number) {
  menuList.forEach((item) => {
    if (item.id === id) {
      item.isToggle = !item.isToggle;
    } else {
      if (item.list) {
        handleToggleMenuItem(item.list, id);
      }
    }
  });
}
</script>

<template>
  <div class="left-side-bar-resize-wrapper relative h-full w-full">
    <div class="absolute right-0 top-[50%] translate-x-1/2 translate-y-1/2 z-100">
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
      class="left-side-bar w-full h-full relative transition transition-all overflow-y-auto flex flex-col amazon-shadow"
      :class="[isLeftSideBarExpanded ? 'w-[55px] min-w-[55px]' : 'w-[250px] min-w-[250px]']"
    >
      <div
        class="left-side-bar-header h-[52.5px] flex text-white items-center justify-center font-bold mb-1 whitespace-nowrap sticky bg-[var(--default-bp-main-color)]"
        :class="{ 'text-lg': isLeftSideBarExpanded }"
      >
        <div class="bcel-logo flex">
          <img
            src="http://10.0.2.187:8080/assets/dist/img/logobcel.png"
            class="h-[35px] w-[35px]"
          />
        </div>
        <!-- <Tooltip
          :content="`BP-COUNTER`"
          theme="customized"
          v-if="isLeftSideBarExpanded"
          :placement="`right`"
          :distance="25"
        >
          <span>B</span>
        </Tooltip> -->
        <span v-if="!isLeftSideBarExpanded" class="ml-2">BP-COUNTER</span>
      </div>
      <div class="left-side-bar-menu flex-1">
        <div
          class="left-side-bar-menu-wrapper absolute w-full overflow-hidden"
          v-if="!loading && menuList && menuList.length > 0"
        >
          <MenuListSideBar
            :menuList
            @toggleMenuItem="(id) => handleToggleMenuItem(menuList, id)"
            :isLeftSideBarExpanded
          />
        </div>
        <div
          class="left-side-bar-menu-wrapper h-full"
          v-if="!(!loading && menuList && menuList.length > 0) && loading"
        >
          <div class="h-full flex justify-center">
            <Spinner01 />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
