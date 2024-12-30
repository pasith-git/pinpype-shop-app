<script setup lang="ts">
import type { MenuItemSideBarProps } from "@/types/props/sidebar";
import { Icon } from "@iconify/vue";
import _ from "lodash";
import { inject } from "vue";
import DetectLink from "../link/DetectLink.vue";
import Tooltip from "../tooltips/Tooltip.vue";

const props = defineProps<MenuItemSideBarProps>();

const route = useRoute();

const { isLeftSideBarExpanded } = inject("left-side-bar") as {
  toggleMenuItem: (id: string) => void;
  isLeftSideBarExpanded: boolean;
};

const emits = defineEmits(["toggleMenuItem"]);

function handleToggleMenuItem(id: number) {
  emits("toggleMenuItem", id);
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
    <Tooltip
      :content="title"
      theme="customized-left-side-bar"
      placement="right"
      :distance="10"
      :disabled="!isLeftSideBarExpanded"
    >
      <DetectLink :to="url" custom v-slot="{ isActive, navigate }">
        <button
          class="min-h-[40px] min-w-[40px] flex w-full p-1 py-1.5 menu-item-sidebar items-center hover:bg-[#E9E9E7] rounded-md my-[1px]"
          :class="{
            '!bg-[#34d399] font-bold text-white !hover:bg-[#2fc68f] transition-all mb-[2px]':
              route.path === url,
            'bg-[#E9E9E7] !hover:bg-[#dfdfdf] transition-all': isToggle,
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
          v-on="{
            ...(listExists && {
              click: () => handleToggleMenuItem(id),
            }),
            ...(!listExists &&
              url && {
                click: () => navigate(),
              }),
          }"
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
    </Tooltip>
    <Transition class="overflow-hidden">
      <div class="menu-item-sidebar-list" v-if="isToggle">
        <ul class="text-[15px] menu-item-sidebar-list-menu">
          <MenuItemSideBar
            v-for="menu in list"
            :key="menu.id"
            v-bind="menu"
            @toggle-menu-item="handleToggleMenuItem"
          />
        </ul>
      </div>
    </Transition>
  </div>
</template>

<style>
.menu-item-sidebar-list-menu .v-popper--theme-customized .v-popper__inner {
  font-weight: bold !important;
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
