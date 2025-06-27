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

export const useSideBarStore = defineStore("sidebar", () => {
  const { $ppFetch } = useNuxtApp();

  const loading = ref(false);
  const menus = ref<Menu[]>([]);

  async function fetchSideBar() {
    loading.value = true;
    try {
      $ppFetch<Response<Menu[]>>(apiPath.menu.getAll, {
        query: {
          filter_equal_by_is_active: true,
        },
        credentials: "include",
        ignoreResponseError: true,
        method: "get",
        onResponse(data: any) {
          let storedMenuList = [];
          try {
            storedMenuList = JSON.parse(localStorage.getItem("left_side_menu_list") || "[]");
          } catch (e) {}

          menus.value = generateMenu(data.response._data.data);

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

  return { fetchSideBar, loading, menus };
});
