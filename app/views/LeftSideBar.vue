<script setup lang="ts">
import type Menu from "@/interfaces/models/menu.model";
import { Icon } from "@iconify/vue";
import { provide, ref } from "vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import MenuListSideBar from "~/components/sidebar/MenuListSideBar.vue";
import { useSideBarStore } from "~/store/sidebar";

const sideBarStore = useSideBarStore();

const route = useRoute();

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

function handleAutoToggleMenuItem(menuList: Menu[], path: string) {
  menuList.forEach((item) => {
    if (item.list?.some((subMenu) => subMenu.url === path)) {
      item.isToggle = true;
    } else {
      if (item.list) {
        handleAutoToggleMenuItem(item.list, path);
      } else {
        item.isToggle = false;
      }
    }
  });
}

function areAllParentMenuItemsToggled(menuList: Menu[]): boolean {
  return menuList.every(
    (item) => item.list.length === 0 || (item.isToggle && areAllParentMenuItemsToggled(item.list)),
  );
}

function handleToggleAllMenuItems(menuList: Menu[], isToggle: boolean) {
  menuList.forEach((item) => {
    if (item.list.length > 0) {
      item.isToggle = !isToggle;
      handleToggleAllMenuItems(item.list, !isToggle);
    }
  });
}

watch(
  [() => route.path, () => menuList.value],
  ([p, m]) => {
    handleAutoToggleMenuItem(menuList.value, p);
  },
  { immediate: true, deep: true },
);
</script>

<template>
  <div class="left-side-bar-resize-wrapper relative h-full w-full">
    <div
      class="absolute right-0 top-[25%] translate-x-1/2 translate-y-1/2 z-200"
      v-if="menuList.length > 0"
    >
      <button
        @click="handleToggleAllMenuItems(menuList, areAllParentMenuItemsToggled(menuList))"
        class="left-side-bar-resize-btn p-2 bg-white rounded-full flex st-shadow border-1 border-solid border-[#d5d5d5] hover:scale-130 transition-all"
      >
        <Icon
          :icon="`${areAllParentMenuItemsToggled(menuList) ? 'fa-solid:angle-up' : 'fa-solid:angle-down'}`"
          height="none"
          :style="{ width: '24px', height: '24px' }"
        ></Icon>
      </button>
    </div>

    <div class="absolute right-0 top-[50%] translate-x-1/2 translate-y-1/2 z-200">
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
      class="left-side-bar w-full h-full relative transition transition-all flex flex-col amazon-shadow z-50"
      :class="[isLeftSideBarExpanded ? 'w-[55px] min-w-[55px]' : 'w-[270px] min-w-[270px]']"
    >
      <div
        class="left-side-bar-header h-[52.5px] flex text-white items-center justify-center font-bold whitespace-nowrap sticky bg-[var(--default-bp-main-color)]"
        :class="{ 'text-lg': isLeftSideBarExpanded }"
      >
        <div class="bcel-logo flex">
          <button class="flex" @click="navigateTo('/')">
            <img
              src="http://10.0.2.187:8080/assets/dist/img/logobcel.png"
              class="h-[35px] w-[35px]"
            />
          </button>
        </div>
        <!-- <Tooltip
          :content="`BCEL Bill Payment`"
          theme="customized"
          v-if="isLeftSideBarExpanded"
          :placement="`right`"
          :distance="25"
        >
          <span>B</span>
        </Tooltip> -->
        <span v-if="!isLeftSideBarExpanded" class="ml-2">BCEL Bill Payment</span>
      </div>
      <div class="left-side-bar-menu flex-1 overflow-y-auto relative">
        <div
          class="left-side-bar-menu-wrapper absolute w-full overflow-hidden mt-[2px]"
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
