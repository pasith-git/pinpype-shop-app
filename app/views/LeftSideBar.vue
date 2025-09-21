<script setup lang="ts">
import type Menu from "@/interfaces/models/menu.model";
import { Icon } from "@iconify/vue";
import { provide, ref } from "vue";
import Spinner01 from "~/components/loaders/Spinner01.vue";
import MenuListSideBar from "~/components/sidebar/MenuListSideBar.vue";
import { useFeatureStore } from "~/store/feature";
import { useSideBarStore } from "~/store/sidebar";

const sideBarStore = useSideBarStore();

const featureStore = useFeatureStore();

const emits = defineEmits(["triggerSameRoute"]);

const route = useRoute();

const {
  menus: menuList,
  loading,
  isLeftSideBarExpanded: storeIsLeftSideBarExpanded,
} = storeToRefs(sideBarStore);

watch(
  () => route.params.pid,
  (v) => {
    sideBarStore.fetchSideBar(typeof v === "string" ? v : undefined);
  },
  { immediate: true },
);

const isLeftSideBarExpanded = ref<boolean>(false);

const shouldAnimate = ref(false);
const isMounted = ref(false);

onMounted(() => {
  isMounted.value = true;
});

watch(isLeftSideBarExpanded, (v, __) => {
  storeIsLeftSideBarExpanded.value = v;
  if (isMounted.value) {
    shouldAnimate.value = true;
  }
});

provide("left-side-bar", {
  toggleMenuItem: (id: string) => {},
  toggleLeftSideBar: () => {
    isLeftSideBarExpanded.value = !isLeftSideBarExpanded.value;
  },
  isLeftSideBarExpanded,
});

function storedToggledIds(menuList: Menu[]) {
  const toggledIds: number[] = [];

  function collectToggledItems(list: Menu[]) {
    list.forEach((item) => {
      if (item.isToggle) {
        toggledIds.push(item.id);
      }
      if (item.list) {
        collectToggledItems(item.list);
      }
    });
  }

  collectToggledItems(menuList);
  localStorage.setItem("left_side_menu_toggled_ids", JSON.stringify(toggledIds));
}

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
  storedToggledIds(menuList);
  localStorage.setItem("left_side_menu_list", JSON.stringify(menuList));
}

function handleNavigateMenuItem(menuList: Menu[], params: any) {
  for (const menu of menuList) {
    if (menu.id === params.id) {
      const activeTab = featureStore.activeTabs.find((tab) => tab.id === menu.id);
      if (!activeTab) {
        featureStore.activeTabs.push({
          ...menu,
        });
        if (menu.url === route.path) {
          emits("triggerSameRoute", menu);
        }
      }
      localStorage.setItem("active_tabs", JSON.stringify(featureStore.activeTabs));
    }
    if (menu.list) {
      const found = handleNavigateMenuItem(menu.list, params);
    }
  }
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
  localStorage.setItem("left_side_menu_list", JSON.stringify(menuList));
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
  storedToggledIds(menuList);
  localStorage.setItem("left_side_menu_list", JSON.stringify(menuList));
}

/* watch(
  [() => menuList.value],
  ([p]) => {
    const stored = localStorage.getItem("left_side_menu_list");
    let parsed: typeof p = [];

    if (stored) {
      try {
        parsed = JSON.parse(stored);
      } catch (e) {}
    }

    if (parsed.length > 0 && JSON.stringify(parsed) !== JSON.stringify(p)) {
      menuList.value = parsed;
    }

    handleAutoToggleMenuItem(menuList.value, route.path);
  },
  { immediate: true, deep: true },
); */

function toggleLeftSideBarExpanded() {
  isLeftSideBarExpanded.value = !isLeftSideBarExpanded.value;
  localStorage.setItem("is_left_side_bar_expanded", JSON.stringify(isLeftSideBarExpanded.value));
}

onMounted(() => {
  const stored = localStorage.getItem("is_left_side_bar_expanded");
  if (stored) {
    try {
      isLeftSideBarExpanded.value = JSON.parse(stored);
    } catch (e) {
      isLeftSideBarExpanded.value = false;
    }
  }
});
</script>

<template>
  <div class="left-side-bar-resize-wrapper relative h-full w-full" v-if="isMounted">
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
        @click="toggleLeftSideBarExpanded"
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
      class="left-side-bar w-full h-full transition-all relative flex flex-col amazon-shadow z-50"
      :class="[isLeftSideBarExpanded ? 'w-[55px] min-w-[55px]' : 'w-[240px] min-w-[240px]']"
    >
      <div
        class="left-side-bar-header h-[52.5px] flex text-white items-center justify-center font-bold whitespace-nowrap sticky bg-[var(--default-bp-main-color)]"
        :class="{ 'text-lg': isLeftSideBarExpanded }"
      >
    
        <span
          v-if="isLeftSideBarExpanded"
          v-ptooltip="{
            ariaId: 'cell',
            computeTransformOrigin: true,
            popperTriggers: ['hover'],
            content: `Pinpype Shop (beta v1.0)`,
            placement: 'top',
          }"
          >P S</span
        >
        <span v-if="!isLeftSideBarExpanded" class="ml-2">Pinpype Shop (beta v1.0)</span>
      </div>
      <div class="left-side-bar-menu flex-1 overflow-y-auto relative">
        <div
          class="left-side-bar-menu-wrapper absolute w-full overflow-hidden mt-[2px]"
          v-if="!loading && menuList && menuList.length > 0"
        >
          <MenuListSideBar
            :menuList
            @toggleMenuItem="(id) => handleToggleMenuItem(menuList, id)"
            @navigateMenuItem="(params) => handleNavigateMenuItem(menuList, params)"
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
