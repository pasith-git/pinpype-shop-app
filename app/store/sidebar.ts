import { apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import { defineStore } from "pinia";
import type Menu from "~/interfaces/models/menu.model";
import { generateMenu } from "~/utils/menu";

function applyToggles(currentMenus: Menu[], toggledMenus: Menu[]) {
  return currentMenus.map((menu) => {
    const toggleMatch = toggledMenus.find((t) => t.id === menu.id);
    const isToggle = toggleMatch?.isToggle ?? false;

    return {
      ...menu,
      isToggle,
      list: applyToggles(menu.list || [], toggleMatch?.list || []),
    };
  });
}

function applyToggledIds(menuList: Menu[], toggledIds: number[]) {
  menuList.forEach((item) => {
    item.isToggle = toggledIds.includes(item.id);
    if (item.list) {
      applyToggledIds(item.list, toggledIds);
    }
  });
  return menuList;
}

function detectRouteMenus(menuList: Menu[], pid?: any) {
  menuList.forEach((item) => {
    item.url = item.url
      ? item.group_name && item.group_name.toLowerCase() === "home"
        ? `${item.url}${pid ? `/${pid}` : ""}`
        : `${item.url}${pid ? `/${pid}` : ""}`
      : "";
    if (item.list) {
      detectRouteMenus(item.list, pid);
    }
  });
  return menuList;
}

export const useSideBarStore = defineStore("sidebar", () => {
  const { $shopFetch } = useNuxtApp();

  const loading = ref(false);
  const isLeftSideBarExpanded = ref(false);
  const menus = ref<Menu[]>([]);
  const route = useRoute();

  async function fetchSideBar(pid?: string) {
    loading.value = true;
    try {
      await $shopFetch<Response<Menu[]>>(apiPath.menu.getAll, {
        query: {
          filter_equal_by_is_active: true,
          filter_equal_by_shop_package_payment_id: pid,
        },
        credentials: "include",
        ignoreResponseError: true,
        method: "get",
        onResponse(data: any) {
          let storedMenuList = [];
          try {
            storedMenuList = JSON.parse(localStorage.getItem("left_side_menu_list") || "[]");
          } catch (e) {}

          const storedToggledIds = (() => {
            try {
              const parsed = JSON.parse(localStorage.getItem("left_side_menu_toggled_ids") || "[]");
              return Array.isArray(parsed) ? parsed : [];
            } catch {
              return [];
            }
          })();

          menus.value = applyToggledIds(
            generateMenu(detectRouteMenus(data.response._data.data, route.params?.pid)),
            storedToggledIds,
          );

          if (Array.isArray(storedMenuList) && storedMenuList.length > 0) {
            localStorage.setItem(
              "left_side_menu_list",
              JSON.stringify(applyToggles(menus.value, storedMenuList)),
            );
          }

          loading.value = false;
        },
        onReponseError(context: any) {
          loading.value = false;
        },
      });
    } finally {
    }
  }

  return { fetchSideBar, loading, menus, isLeftSideBarExpanded };
});
