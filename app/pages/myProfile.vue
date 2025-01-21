<script setup lang="tsx">
import { type RowStatus } from "@/components/table/DataTable.vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import type User from "@/interfaces/models/user.model";
import { useToast } from "@/lib/toast/useToast";
import Tag from "primevue/tag";
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import { usePreAuthStore } from "~/store/preAuth";
import { generateBreadcrumb } from "~/utils/feature";
import { bgHexColor, textHexColor } from "~/utils/randomColor";
import { Icon } from "@iconify/vue";

const { addToast } = useToast();

const { $ppFetch } = useNuxtApp();

const preAuthStore = usePreAuthStore();

const totalCountUsers = ref("");
const rowStatus = ref<RowStatus>("idle");

const {
  data: userData,
  status,
  refresh: userRefresh,
} = useAsyncData(`data`, () =>
  $ppFetch<Response<User[]>>(apiPath.user.getAll, {
    query: {
      filter_equal_by_id: preAuthStore.activeUser?.id,
    },
    onRequest() {
      rowStatus.value = "loading";
    },
    onResponse(context: any) {
      const xTotalLength = context.response.headers.get("X-total-length");
      totalCountUsers.value = xTotalLength !== "0" ? xTotalLength || "" : "";
      if (totalCountUsers.value) {
        rowStatus.value = "found";
      } else {
        rowStatus.value = "not found";
      }
    },
    onResponseError() {
      rowStatus.value = "not found";
    },
    onRefresh() {
      userRefresh();
    },
  }),
);

const breadcrumbList = ref(
  generateBreadcrumb([
    { name: "home", url: "/", onlyIcon: "ic:baseline-home" },
    { name: "my profile", url: "/my-profile" },
  ]),
);

const activeUser = computed(() => userData.value?.data?.[0] || null);

function setDefaultImage(event: Event) {
  const target = event.target as HTMLImageElement;
  target.src = "/avatar.png";
}
</script>
<template>
  <PreLoad>
    <div class="management-breadcrumb mb-4">
      <Breadcrumb :breadcrumbList />
    </div>
    <!-- <pre>{{ preAuthStore.activeUser }}</pre> -->
    <!-- <pre>{{ activeUser }}</pre> -->
    <div class="my-profile overflow-auto grid p-1" v-if="activeUser">
      <div
        class="my-profile-layout grid gap-3 sm-grid-cols-1 md-grid-cols-1 lg-grid-cols-2 2xl-grid-cols-3 md:gap-x-3"
      >
        <div class="profile-details amazon-shadow p-4 rounded flex">
          <div class="mr-4 flex justify-center rounded-full items-center">
            <div
              class="flex bg-blue items-center rounded-full border border-solid border-white h-[50px] trello-shadow"
            >
              <Icon
                icon="heroicons:user-20-solid"
                height="none"
                :style="{ width: '50px', height: '30px', color: 'white' }"
              />
            </div>
          </div>
          <div class="flex flex-col">
            <div class="flex">
              <span class="font-bold text-lg">{{ activeUser.username }}</span>
              <span class="font-bold text-lg ml-2">{{ activeUser.fullname }}</span>
            </div>
            <span class="text-sm font-bold color-[var(--default-semi-text)]">{{
              activeUser.email
            }}</span>
          </div>
        </div>
        <div class="profile-details amazon-shadow p-4 rounded">
          <div class="font-bold">ບົດບາດ</div>
          <div
            class="text-sm font-bold color-[var(--default-semi-text)] grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-2 2xl-grid-cols-2 md:gap-x-3"
            v-if="preAuthStore.activeUser?.role_names"
          >
            <div
              class="trello-shadow"
              v-for="role in preAuthStore.activeUser?.role_names"
              :style="{ color: textHexColor(role), background: bgHexColor(role) }"
            >
              <div class="border border-solid border-white p-2">
                {{ role }}
              </div>
            </div>
          </div>
        </div>
        <div class="profile-details amazon-shadow p-4 rounded">
          <div class="flex flex-col">
            <span class="font-bold">Last login</span>
            <span class="text-sm font-bold color-[var(--default-semi-text)]">{{
              activeUser.last_login
                ? dayjs.utc(activeUser.last_login).tz().format(dateStr.dbDatetimeWithoutSecond) +
                  " " +
                  `(${dayjs.utc().tz().format("Z")})`
                : "null"
            }}</span>
          </div>
        </div>
      </div>
    </div>
    <div v-else class="profile-details amazon-shadow p-4 rounded">
      <div class="flex flex-col">
        <span class="font-bold">ບົດບາດ</span>
        <span class="text-sm font-bold color-[var(--default-semi-text)]">
          <Tag :style="{ background: bgHexColor('non-committee') }">
            <span :style="{ color: textHexColor('non-committee') }"> NON-COMMITTEE </span>
          </Tag>
        </span>
      </div>
    </div>
  </PreLoad>
</template>
