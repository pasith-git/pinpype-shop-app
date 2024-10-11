import FloatingVue from "floating-vue";
import { floatingVueTheme } from "~/app/themes";
import "floating-vue/dist/style.css";

export default defineNuxtPlugin(({ vueApp }) => {
  vueApp.use(FloatingVue, floatingVueTheme);
});
