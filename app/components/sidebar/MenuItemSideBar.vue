<script setup lang="ts">
import type { MenuItemSideBarProps } from "@/types/props/sidebar";
import _ from "lodash";
import { inject } from "vue";
import DetectLink from "../link/DetectLink.vue";
import Tooltip from "../tooltips/Tooltip.vue";
import { Icon } from "@iconify/vue";

const props = defineProps<MenuItemSideBarProps>();

const route = useRoute();
console.log(route.path);

const { toggleMenuItem, isLeftSideBarExpanded } = inject("left-side-bar") as {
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
      result.width = 13;
      result.height = 13;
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
  <div class="menu-item-sidebar-wrapper">
    <Tooltip
      :content="$t(_.capitalize(title))"
      theme="customized-left-side-bar"
      placement="right"
      :distance="10"
      :disabled="!isLeftSideBarExpanded"
    >
      <DetectLink :to="url" custom v-slot="{ isActive, navigate }">
        <button
          class="min-h-[40px] flex text-white w-full p-1 py-1.5 menu-item-sidebar items-center hover:bg-[#1b2333]"
          :class="{ '!bg-blue-600 font-bold': route.path === url }"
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
              {{ $t(_.capitalize(props.title)) }}
            </div>
            <div class="menu-item-sidebar-toggle mr-1" v-if="listExists">
              <button class="flex text-white">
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
        <ul class="text-sm menu-item-sidebar-list-menu">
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
