<script setup lang="ts">
import { Icon } from "@iconify/vue";
import _ from "lodash";
import dayjs from "@/helpers/dayjs.helper";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";

type MyPackageCardProps = Partial<ShopTrackingUser> & {
  no: number;
};

const router = useRouter();
const route = useRoute();

const props = defineProps<MyPackageCardProps>();

const timeLeft = ref<null | {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}>(null);

let timer: NodeJS.Timeout;

const calculateTimeLeft = () => {
  const now = dayjs();
  const target = dayjs(props.shop_package_payment?.expired_at);
  const diff = target.diff(now);

  if (diff <= 0) {
    timeLeft.value = null;
    clearInterval(timer);
    return;
  }

  const totalSeconds = Math.floor(diff / 1000);

  const days = Math.floor(totalSeconds / (60 * 60 * 24));
  const hours = Math.floor((totalSeconds % (60 * 60 * 24)) / (60 * 60));
  const minutes = Math.floor((totalSeconds % (60 * 60)) / 60);
  const seconds = totalSeconds % 60;

  timeLeft.value = { days, hours, minutes, seconds };
};

onMounted(() => {
  calculateTimeLeft();
  timer = setInterval(calculateTimeLeft, 1000);
});

onUnmounted(() => {
  clearInterval(timer);
});

watch(
  () => props.shop_package_payment?.expired_at,
  () => {
    calculateTimeLeft();
  },
);
</script>
<template>
  <div class="menu-card p-4 amazon-shadow rounded-md relative">
    <div
      class="absolute right-0 top-0 mt-1.5 mr-2 font-bold text-sm rounded-[25px] material-shadow"
    >
      <div
        class="bg-gray-500 p-[4px] flex justify-center items-center rounded-[25px] min-w-[25px] h-[25px] border border-solid border-white color-white"
      >
        {{ props.no }}
      </div>
    </div>
    <div class="header">
      <div class="wrapper flex items-center">
        <div class="icon mr-2 rounded-md flex p-1 text-white bg-[var(--default-bp-main-color)]">
          <Icon :icon="`ri:box-3-fill`" height="none" :style="{ width: '25px', height: '25px' }" />
        </div>
        <div class="title font-bold truncate">
          {{ _.capitalize(`${props.shop_package_payment?.shop_package.name}`) }}
        </div>
      </div>
    </div>
    <div class="body mt-5">
      <div class="time-left flex gap-2 mb-3 justify-center">
        <div
          v-for="(tl, i) in Object.keys({ ...timeLeft })"
          :key="i"
          class="amazon-shadow flex-1 text-center"
        >
          <div
            class="font-extrabold py-1 bg-gray-800 text-white border border-solid border-white rounded"
          >
            {{ tl[0]?.toUpperCase() }}
          </div>
          <div
            class="border border-solid border-white color-white bg-green-500 p-2 rounded font-bold"
          >
            {{ (timeLeft?.[tl] as number).toString().padStart(2, "0") }}
          </div>
        </div>
      </div>
      <button
        @click="router.push({ path: `/center/${props.shop_package_payment?.id}` })"
        class="p-2 text-center w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid hover:text-green-700 hover:border-green-500 transition-all"
      >
        {{ "ຈັດການ" }}
      </button>
    </div>
  </div>
</template>
