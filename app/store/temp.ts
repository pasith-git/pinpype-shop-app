import type User from "@/interfaces/models/user.model";
import { defineStore } from "pinia";

export const useTemp = defineStore("temp", () => {
  const data = ref<any>({});

  return {
    data,
  };
});
