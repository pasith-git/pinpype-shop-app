import { defineStore } from "pinia";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import type User from "@/interfaces/models/user.model";
import type Menu from "~/interfaces/models/menu.model";

export const useSideBarStore = defineStore("sidebar", () => {
  const { $ppFetch } = useNuxtApp();

  const loading = ref(false);
  const menus = ref<Menu[]>([]);

  async function fetchSideBar() {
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
  }

  return { fetchSideBar, loading, menus };
});
