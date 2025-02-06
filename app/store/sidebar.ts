import { apiPath } from "@/constants/api.constant";
import type Response from "@/interfaces/models/response.model";
import { defineStore } from "pinia";
import type Menu from "~/interfaces/models/menu.model";
import { generateMenu } from "~/utils/menu";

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
          menus.value = generateMenu(data.response._data.data);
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
