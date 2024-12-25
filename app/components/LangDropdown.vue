<script setup lang="ts">
import { Icon } from "@iconify/vue";
import Menu from "primevue/menu";
import { ref } from "vue";
import { useI18n } from "vue-i18n";

const { locale, setLocale } = useI18n();

const languageNames: Record<string, string> = {
  en: "united-kingdom",
  la: "laos",
};

const menu = ref();
const items = ref([
  {
    label: "Select Language",
    items: [
      {
        id: "en",
        label: "English (UK)",
        icon: "united-kingdom",
      },
      {
        id: "la",
        label: "ລາວ",
        icon: "laos",
      },
    ],
  },
]);

const toggle = (e: any) => {
  menu.value.toggle(e);
};

function handleChangeLocale(id: string) {
  localStorage.setItem("lang", id);
  setLocale(id);
}
</script>
<template>
  <div class="lang">
    <button
      @click="toggle"
      aria-haspopup="true"
      aria-controls="overlay_menu"
      class="flex items-center btn-lang-switcher"
    >
      <span class="font-bold mr-1">
        {{ locale.toUpperCase() }}
      </span>
      <Icon
        :icon="`twemoji:flag-${languageNames[locale.toLowerCase()]}`"
        height="none"
        :style="{ width: '20px', height: '20px' }"
      />
    </button>
    <Menu ref="menu" id="overlay_menu" :model="items" :popup="true">
      <template #item="{ item }">
        <button class="p-2 flex w-full items-center" @click="handleChangeLocale(item.id)">
          <Icon
            :icon="`twemoji:flag-${item.icon}`"
            height="none"
            :style="{ width: '20px', height: '20px' }"
            class="mr-1"
          />
          <span>{{ item.label }}</span>
        </button>
      </template>
    </Menu>
  </div>
</template>
