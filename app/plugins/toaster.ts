import { defineNuxtPlugin } from "#app";
import ToastPlugin from "@/lib/toast/toaster";
import { useToast } from "@/lib/toast/useToast";
import "@/lib/toast/toaster.css";

export default defineNuxtPlugin(({ vueApp, provide }) => {
  vueApp.use(ToastPlugin);
  provide("addToast", vueApp.config.globalProperties.$addToast);
});
