import { apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import { defineStore } from "pinia";
import type Menu from "~/interfaces/models/menu.model";

export const useSideBarStore = defineStore("sidebar", () => {
  const { $ppFetch } = useNuxtApp();

  const loading = ref(false);
  const menus = ref<Menu[]>([]);

  async function fetchSideBar() {
    loading.value = true;
    try {
      const {
        data: menuData,
        status,
        refresh: menuRefresh,
      } = await $ppFetch<Response<Menu[]>>(apiPath.menu.getAll, {
        credentials: "include",
        ignoreResponseError: true,
        method: "get",
        onResponse(data: any) {
          menus.value = generateMenu(data.response._data.data);
        },
      });
    } finally {
      loading.value = false;
    }
  }

  return { fetchSideBar, loading, menus };
});
