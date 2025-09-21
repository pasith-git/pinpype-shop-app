<script setup lang="ts">
import type { MenuItemSideBarProps } from "@/types/props/sidebar";
import { Icon } from "@iconify/vue";
import _ from "lodash";
import { inject } from "vue";
import DetectLink from "../link/DetectLink.vue";

const props = defineProps<MenuItemSideBarProps>();
const route = useRoute();

const { isLeftSideBarExpanded } = inject("left-side-bar") as {
  toggleMenuItem: (id: string) => void;
  isLeftSideBarExpanded: boolean;
};

const emits = defineEmits(["toggleMenuItem", "navigateMenuItem"]);

function handleToggleMenuItem(id: number) {
  emits("toggleMenuItem", id);
}

function handleNavigateMenuItem(id: number, navigate: any) {
  emits("navigateMenuItem", { id, navigate });
}

const prefixIcon = computed(() => {
  const result = {
    name: "",
    width: 0,
    height: 0,
  };
  if (props.icon) {
    result.name = props.icon;
    result.width = 20;
    result.height = 20;
  } else {
    if (props.level !== 1) {
      result.name = "codicon:circle";
      result.width = 20;
      result.height = 20;
    } else {
      if (props.level === 1) {
        result.name = "fa6-solid:circle-dot";
        result.width = 10;
        result.height = 10;
      }
    }
  }

  return result;
});

const listExists = props.list && props.list.length > 0;
</script>

<template>
  <div class="menu-item-sidebar-wrapper w-full">
    <DetectLink :to="url" custom v-slot="{ isActive, navigate }">
      <button
        v-ptooltip="{ content: title, placement: 'right', popperTriggers: ['hover'], distance: 10 }"
        class="min-h-[40px] min-w-[40px] flex w-full p-1 py-1.5 menu-item-sidebar items-center hover:bg-[#E9E9E7] rounded-md my-[1px]"
        :class="{
          'text-white active': route.path === url,
          'bg-[#E9E9E7] !hover:bg-[#dfdfdf]': isToggle,
        }"
        :style="{
          ...(!isLeftSideBarExpanded && {
            paddingLeft: `${padding}px`,
          }),
          ...(!listExists &&
            !url && {
              opacity: 0.4,
              pointerEvents: 'none',
            }),
        }"
        @click="
          () => (listExists ? handleToggleMenuItem(id) : handleNavigateMenuItem(id, navigate))
        "
      >
        <div
          class="menu-item-sidebar-icon"
          :class="{
            'w-full text-xl flex justify-center': isLeftSideBarExpanded,
            'pl-1': !isLeftSideBarExpanded,
          }"
        >
          <div class="flex p-1 icon items-center">
            <Icon
              :icon="icon || prefixIcon.name"
              height="none"
              :style="{
                width: `${prefixIcon.width}px`,
                height: `${prefixIcon.height}px`,
              }"
            />
          </div>
        </div>
        <template v-if="!isLeftSideBarExpanded">
          <div class="text-left menu-item-sidebar-title grow ml-1 truncate">
            {{ title }}
          </div>
          <div class="menu-item-sidebar-toggle mr-1" v-if="listExists">
            <button class="flex">
              <Icon
                icon="fa-solid:angle-right"
                class="transition"
                :class="{ 'rotate-90': isToggle }"
                height="none"
                style="width: 20px; height: 20px"
              >
              </Icon>
            </button>
          </div>
        </template>
      </button>
    </DetectLink>
    <Transition>
      <div class="menu-item-sidebar-list" v-if="isToggle">
        <ul class="text-[16px] flex flex-col menu-item-sidebar-list-menu gap-y-[0.5px]">
          <MenuItemSideBar
            v-for="menu in list"
            :key="menu.id"
            v-bind="menu"
            @navigate-menu-item="handleNavigateMenuItem(menu.id, navigateTo)"
          />
        </ul>
      </div>
    </Transition>
  </div>
</template>

<style>
.menu-item-sidebar {
  transition: background-color 0.2s ease;
}

.menu-item-sidebar-list-menu .v-popper--theme-customized .v-popper__inner {
  font-weight: bold !important;
}

.menu-item-sidebar.active {
  position: relative;
  background: linear-gradient(
    118deg,
    #2e8b57 0%,
    /* dark green */ #43c23e 50%,
    /* vibrant green */ rgba(67, 194, 62, 0.7) 100% /* soft transparent green */
  );
  box-shadow: 0 0 12px 2px rgba(50, 205, 50, 0.5);
}

.v-enter-active,
.v-leave-active {
  transition: all 0.5s ease;
  max-height: 500px;
}

.v-enter-from,
.v-leave-to {
  opacity: 0;
  max-height: 0px;
}
</style>
