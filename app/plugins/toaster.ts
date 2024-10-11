import { defineNuxtPlugin } from "#app";
import ToastPlugin from "~/app/lib/toast/toaster";
import "~/app/lib/toast/toaster.css";

export default defineNuxtPlugin(({ vueApp }) => {
  vueApp.use(ToastPlugin);
});
