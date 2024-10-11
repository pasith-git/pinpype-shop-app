import { defineNuxtPlugin } from "#app";
import ToastPlugin from "@/lib/toast/toaster";
import "@/lib/toast/toaster.css";

export default defineNuxtPlugin(({ vueApp }) => {
  vueApp.use(ToastPlugin);
});
