<script setup lang="tsx">
import Breadcrumb from "~/components/Breadcrumb.vue";
import PreLoad from "~/components/PreLoad.vue";
import DataTable, { type RowStatus } from "@/components/table/DataTable.vue";
import { Icon } from "@iconify/vue";
import { createColumnHelper } from "@tanstack/vue-table";
import Checkbox from "primevue/checkbox";
import qs from "qs";
import { h } from "vue";
import { apiBaseUrl, apiPath } from "@/constants/api.constant";
import { dateStr } from "@/constants/feature.constant";
import message from "@/constants/message.constant";
import dayjs from "@/helpers/dayjs.helper";
import type Response from "@/interfaces/models/response.model";
import type Group from "@/interfaces/models/group.model";
import type User from "@/interfaces/models/user.model";
import { useToast } from "@/lib/toast/useToast";
import { createdUserchema, updatedUserSchema } from "@/schemas/user.schema";
import type DataTableFilter from "@/types/dataTableFilter";
import type { DynamicField } from "@/types/field";
import type Role from "@/interfaces/models/role.model";
import { removeObjectKeysWithFalsyValues } from "@/utils/object";
import { filterArrayObjectByKey } from "@/utils/array";
import Null from "~/components/feature/Null.vue";
import TrueOrFalse from "~/components/features/TrueOrFalse.vue";
import _ from "lodash";
import Image from "primevue/image";
import { usePreAuthStore } from "~/store/preAuth";
import Tag from "primevue/tag";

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
          <div class="mr-4">
            <img
              class="w-[50px] h-[50px] rounded-[50px] st-shadow"
              :src="`${apiBaseUrl}${apiPath.image.read}/user-profile-images?q=compressed_${activeUser.image?.profile_image_path}`"
              @error="setDefaultImage"
            />
          </div>
          <div class="flex flex-col">
            <div class="flex">
              <span class="font-bold text-lg">{{ activeUser.username }}</span>
              <Divider layout="vertical" />
              <span class="font-bold text-lg">{{ activeUser.fullname }}</span>
            </div>
            <span class="text-sm font-bold color-[var(--default-semi-text)]">{{
              activeUser.email
            }}</span>
          </div>
        </div>
        <div
          class="profile-details amazon-shadow p-4 rounded grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-2 2xl-grid-cols-2 md:gap-x-3"
        >
          <div class="flex flex-col">
            <span class="font-bold">ບົດບາດ</span>
            <span
              class="text-sm font-bold color-[var(--default-semi-text)]"
              v-if="preAuthStore.activeUser?.role_names"
            >
              <Tag
                v-for="role in preAuthStore.activeUser?.role_names"
                class="mr-2"
                :style="{ background: bgHexColor(role) }"
              >
                <span :style="{ color: textHexColor(role) }">
                  {{ role }}
                </span>
              </Tag>
            </span>
          </div>
        </div>
        <div
          class="profile-details amazon-shadow p-4 rounded grid gap-3 sm-grid-cols-1 md-grid-cols-2 lg-grid-cols-2 2xl-grid-cols-2 md:gap-x-3"
        >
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
