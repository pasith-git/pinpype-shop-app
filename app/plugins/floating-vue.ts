import FloatingVue, { vTooltip } from "floating-vue";
import { floatingVueTheme } from "@/themes";
import "floating-vue/dist/style.css";

export default defineNuxtPlugin(({ vueApp }) => {
  vueApp.directive("ptooltip", vTooltip);
});
