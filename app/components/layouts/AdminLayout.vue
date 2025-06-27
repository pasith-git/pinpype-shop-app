<script setup lang="ts">
import { useToast } from "@/lib/toast/useToast";
import { Icon } from "@iconify/vue";
import { Transition } from "vue";
import { useRoute } from "vue-router";
import { apiPath } from "~/constants/api.constant";
import type Announcement from "~/interfaces/models/announcement.model";
import type Menu from "~/interfaces/models/menu.model";
import type Response from "~/interfaces/models/response.model";
import { useFeatureStore } from "~/store/feature";
import { usePreAuthStore } from "~/store/preAuth";
import Footer from "~/views/Footer.vue";
import LeftSideBar from "~/views/LeftSideBar.vue";
import NavBar from "~/views/NavBar.vue";
import ProgressBar from "../bars/ProgressBar.vue";
import Forbidden from "../features/Forbidden.vue";
import Maintenance from "../features/Maintenance.vue";
import ResetPassword from "../features/ResetPassword.vue";
import Error from "../PageNotFound.vue";
import { useLoadingStore } from "~/store/loading";
import Spinner01 from "../loaders/Spinner01.vue";
import type { PendingTelecom } from "~/interfaces/models/telecom.model";

type percentageList = {
  name: string;
  percentage: number;
};

const route = useRoute();

const { $ppFetch } = useNuxtApp();

const { addToast } = useToast();

const featureStore = useFeatureStore();

const preAuthStore = usePreAuthStore();

const loadingStore = useLoadingStore();

const loadingStoreRefs = storeToRefs(loadingStore);

const featureStoreRefs = storeToRefs(featureStore);

const percentageList = ref<percentageList[]>([]);

const { $nuxtSocket } = useNuxtApp();

const isBlockedPage = ref();

$nuxtSocket.notification.onmessage = async (event) => {
  if (event.data) {
    if (event.data === "reconcile-completed") {
      localStorage.setItem("is_triggered_updating_telecom_pending", "true");
      localStorage.setItem("is_triggered_updating_telecom_balances", "true");
      featureStoreRefs.triggerCount.value++;
      loadingStoreRefs.processMarkingAsSuccessOnCheckingPending.value = false;
      loadingStoreRefs.processMarkingAsRefundedOnCheckingPending.value = false;
      loadingStoreRefs.processMarkingAsSuccessOnCheckingBalances.value = false;
      loadingStoreRefs.processMarkingAsRefundedOnCheckingBalances.value = false;
    } else {
      addToast(event.data, "error");
    }
  }
};

$nuxtSocket.data.onmessage = (event) => {
  const { count, ...data } = JSON.parse(event.data);

  const baseResult = (
    Object.entries(data).map(([name, percentage], i) => {
      return {
        name: name,
        percentage: percentage as number,
      };
    }) || []
  ).filter((v) => v.percentage < 100);

  const result = baseResult
    .map((v, i) => {
      const nameResult = v.name.split("_");
      return {
        no: i,
        ...v,
        name: `${nameResult[0]}, queue ${i + 1}`,
      };
    })
    .sort((a, b) => a.no.toString().localeCompare(b.no.toString()));

  percentageList.value = result;
};

$nuxtSocket.file.onmessage = (event) => {
  if (event.data) {
    downloadFile(event.data, { filename: "test.xlsx" });
  }
};

const announcements = ref<Announcement[]>([]);

$nuxtSocket.announcement.onmessage = (event) => {
  if (event.data) {
    let announcementsExist: Announcement[] = [];
    try {
      announcementsExist = JSON.parse(event.data).sort(
        (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      );
      announcements.value = announcementsExist;
      activeAnnouncement.value = announcementsExist[currentIndex.value];
    } catch (e) {}
  }
};

const currentIndex = ref(0);
const activeAnnouncement = ref(announcements[currentIndex.value]);

let intervalId: ReturnType<typeof setInterval>;

onMounted(() => {
  intervalId = setInterval(() => {
    currentIndex.value = (currentIndex.value + 1) % announcements.value.length;
    activeAnnouncement.value = announcements.value[currentIndex.value];
  }, 15000);
});

onBeforeUnmount(() => {
  clearInterval(intervalId);
});

const activeTab = ref("");

watch(
  () => route.path,
  (newPath) => {
    activeTab.value = newPath;
  },
);

watch(
  () => route.path,
  async (newPath) => {
    preAuthStore.loading = true;
    function handleResponse(res: any) {
      if (res.status === 200) {
        if (res.data.length > 0) {
          isBlockedPage.value = !res.data?.[0].is_active;
        } else {
          isBlockedPage.value = false;
        }
      } else {
        isBlockedPage.value = true;
      }
    }

    const res = await $ppFetch<Response<Menu>>(apiPath.menu.getAll, {
      query: {
        filter_equal_by_url: newPath,
      },
      method: "GET",
      onRefresh(res: any) {
        handleResponse(res);
      },
      onFailed(res: any) {
        addToast(JSON.stringify(res._data?.errors), "error");
      },
    });

    handleResponse(res);
    preAuthStore.loading = false;
  },
  {
    immediate: true,
  },
);

onMounted(() => {
  const activeTabs = localStorage.getItem("active_tabs");

  if (activeTabs) {
    let parsedActiveTabs = [];
    try {
      parsedActiveTabs = JSON.parse(activeTabs);
    } catch (e) {}
    featureStore.activeTabs = Array.isArray(parsedActiveTabs) ? parsedActiveTabs : [];
  }
  setTimeout(() => {
    activeTab.value = route.path;
  }, 1000);
});

function handleRemoveTab(item: Menu, id: number) {
  const index = featureStore.activeTabs.findIndex((item) => item.id === id);
  if (index !== -1) {
    featureStore.activeTabs.splice(index, 1);
  }
  activeTab.value = "";
  localStorage.setItem("active_tabs", JSON.stringify(featureStore.activeTabs));
}

function handleTriggerSameRoute(item: Menu) {
  activeTab.value = item.url || "";
}

/* onMounted(() => {
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming;

  const keysToKeep = [
    "refresh_token",
    "auth_token",
    "active_tabs",
    "left_side_menu_list",
    "__VUE_DEVTOOLS_NEXT_PLUGIN_SETTINGS__dev.esm.pinia__",
  ];

  Object.keys(localStorage).forEach((key) => {
    if (!keysToKeep.includes(key)) {
      localStorage.removeItem(key);
    }
  });
}); */
</script>

<template>
  <div class="bp-admin-layout-base h-full flex w-full relative">
    <div class="w-[250px] absolute bottom-7 right-2 m-2 z-999" v-if="percentageList.length > 0">
      <div v-for="(percentageItem, index) in percentageList" :key="index">
        <ProgressBar
          v-if="percentageItem.percentage"
          :progress="100"
          class="mt-2"
          :name="percentageItem.name"
        />
      </div>
    </div>
    <template v-if="preAuthStore.loading || isBlockedPage === undefined">
      <router-view name="pageLoad" />
    </template>
    <div
      v-if="!preAuthStore.loading && preAuthStore.isAuthenticated && isBlockedPage === false"
      class="w-full flex overflow-auto"
    >
      <div class="left-panel">
        <LeftSideBar @trigger-same-route="handleTriggerSameRoute" />
      </div>
      <div class="right-panel grow flex flex-col overflow-auto relative min-w-[500px]">
        <NavBar />
        <Transition name="announcer" mode="out-in">
          <div
            :key="currentIndex"
            class="anm m-2 p-2 rounded-2xl font-extrabold flex items-center amazon-shadow text-white text"
            :style="{
              backgroundColor: activeAnnouncement?.background_color || '#9abacb',
            }"
            v-if="activeAnnouncement"
          >
            <Icon
              icon="mage:megaphone-a"
              height="none"
              :style="{ width: '24px', height: `30px`, marginRight: '5px' }"
            /><span
              class="ml-1 truncate"
              v-ptooltip="{
                computeTransformOrigin: true,
                popperTriggers: ['hover'],
                content: decodeUnicodeEscape(activeAnnouncement?.message || ''),
                placement: 'bottom',
              }"
              >{{ decodeUnicodeEscape(activeAnnouncement?.message || "") }}</span
            >
          </div>
        </Transition>

        <div class="card mt-2" v-if="featureStore.activeTabs.length > 0">
          <Tabs :value="activeTab" scrollable @update:value="(v) => navigateTo(v.toString())">
            <TabList>
              <Tab
                v-for="tab in featureStore.activeTabs"
                :key="tab.url"
                :value="tab.url || ''"
                class="!border !border-solid !px-3 !py-2 !mx-1 !rounded-tl !rounded-tr"
              >
                <div class="flex items-center">
                  <span>
                    {{ tab.title }}
                  </span>
                  <Spinner01
                    :loader-attributes="{ class: `!w-[20px] !h-[20px] ml-2` }"
                    v-if="
                      tab.url === '/telecom-checking-pending' &&
                      (loadingStore.processMarkingAsSuccessOnCheckingPending ||
                        loadingStore.processMarkingAsRefundedOnCheckingPending)
                    "
                  />
                  <button
                    class="flex ml-1 p-[3px] rounded-full hover:bg-gray-400 transition-all hover:text-white"
                    @click.stop="handleRemoveTab(tab, tab.id)"
                  >
                    <Icon
                      icon="fa-solid:times"
                      :autofocus="false"
                      :style="{ width: '13px', height: '13px' }"
                    />
                  </button>
                </div>
              </Tab>
            </TabList>
          </Tabs>
        </div>
        <Transition name="fade" mode="out-in" appear>
          <div
            :key="route.path"
            class="main-content p-5 flex flex-col h-full min-h-[500px] overflow-auto"
            id="main-content"
          >
            <router-view />
          </div>
        </Transition>
        <Footer />
      </div>
    </div>
    <template v-if="isBlockedPage === true">
      <Error class="w-full" />
    </template>
    <template
      v-if="
        !preAuthStore.loading &&
        preAuthStore.isForbidden &&
        !preAuthStore.isAuthenticated &&
        isBlockedPage === false
      "
    >
      <Maintenance v-if="preAuthStore.status === 'maintenance'" />
      <ResetPassword v-if="preAuthStore.status === 'resetPassword'" />
      <Forbidden v-if="preAuthStore.status === 'unactivated'" />
    </template>
  </div>
</template>
<style>
.fade-enter-active,
.fade-leave-active {
  transition: all 0.1s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.fade-enter-from {
  transform: scale(0.9);
}

.fade-leave-to {
  transform: none;
}

.announcer-enter-active,
.announcer-leave-active {
  transition: all 0.8s ease;
}

.announcer-enter-from {
  opacity: 0;
}
</style>
