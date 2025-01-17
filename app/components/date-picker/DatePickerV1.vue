<script setup lang="tsx">
import dayjs from "@/helpers/dayjs.helper";
import { Icon } from "@iconify/vue";
import { vTooltip } from "floating-vue";
const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const currentDate = ref(dayjs());

const currentYear = computed(() => {
  return currentDate.value.year();
});

const currentMonth = computed(() => {
  return currentDate.value.month() + 1;
});

const currentDay = computed(() => {
  return currentDate.value.day() + 1;
});

const goToPreviousYear = () => {
  currentDate.value = currentDate.value.subtract(1, "year");
};

const goToNextYear = () => {
  currentDate.value = currentDate.value.add(1, "year");
};

const goToPreviousMonth = () => {
  currentDate.value = currentDate.value.subtract(1, "month");
};

const goToNextMonth = () => {
  currentDate.value = currentDate.value.add(1, "month");
};
</script>
<template>
  <div class="w-full h-full flex justify-center items-center">
    <div class="calendar w-[270px] p-2 trello-shadow rounded-md">
      <div class="mb-2 flex">
        <div class="text-lg font-extrabold mr-auto flex gap-x-1">
          <vDropdown placement="top">
            <button>
              {{ currentDate.format("MMMM") }}
            </button>
            <template #popper>
              <div class="p-2">
                <div class="grid grid-cols-3 gap-1">
                  <button
                    v-for="(m, im) in generateMonths()"
                    :key="im"
                    class="month text-center text-white font-bold rounded opacity-90 border border-white border-solid border-1 trello-shadow"
                  >
                    <div
                      class="rounded px-1 py-1 transition-all bg-blue-600"
                      :class="{ 'bg-green-400': im === currentMonth - 1 }"
                    >
                      {{ m }}
                    </div>
                  </button>
                </div>
              </div>
            </template>
          </vDropdown>

          <vDropdown placement="top">
            <button>{{ currentDate.year() }}</button>
            <template #popper>
              <div class="p-2">
                <div class="flex gap-x-1 mb-2 justify-between items-center">
                  <button
                    @click="goToPreviousYear"
                    class="font-bold rounded opacity-90 border border-white border-solid border-1 trello-shadow"
                  >
                    <span class="flex"
                      ><Icon
                        class="transition-all hover:!scale-125"
                        icon="ic:round-arrow-left"
                        height="none"
                        :style="{ width: '25px', height: '25px' }"
                    /></span>
                  </button>
                  <div
                    class="year text-center text-white font-bold rounded opacity-90 border border-white border-solid border-1 trello-shadow"
                  >
                    <div class="rounded px-1 py-1 transition-all bg-green-400">
                      {{ currentYear }}
                    </div>
                  </div>
                  <button
                    @click="goToNextYear"
                    class="font-bold rounded opacity-90 border border-white border-solid border-1 trello-shadow"
                  >
                    <span class="flex"
                      ><Icon
                        class="transition-all hover:!scale-125"
                        icon="ic:round-arrow-right"
                        height="none"
                        :style="{ width: '25px', height: '25px' }"
                    /></span>
                  </button>
                </div>
                <div class="grid grid-cols-3 gap-1">
                  <button
                    v-for="(y, iy) in generateYears(currentYear)"
                    :key="iy"
                    class="month text-center text-white font-bold rounded opacity-90 border border-white border-solid border-1 trello-shadow"
                  >
                    <div class="rounded px-1 py-1 transition-all bg-blue-600">
                      {{ y }}
                    </div>
                  </button>
                </div>
              </div>
            </template>
          </vDropdown>
        </div>
        <div class="flex gap-x-1">
          <button
            @click="goToPreviousMonth"
            class="font-bold rounded opacity-90 border border-white border-solid border-1 trello-shadow"
          >
            <span class="flex"
              ><Icon
                class="transition-all hover:!scale-125"
                icon="ic:round-arrow-left"
                height="none"
                :style="{ width: '25px', height: '25px' }"
            /></span>
          </button>
          <button
            @click="goToNextMonth"
            class="font-bold rounded opacity-90 border border-white border-solid border-1 trello-shadow"
          >
            <span class="flex"
              ><Icon
                class="transition-all hover:!scale-125"
                icon="ic:round-arrow-right"
                height="none"
                :style="{ width: '25px', height: '25px' }"
            /></span>
          </button>
        </div>
      </div>
      <div class="day-names grid grid-cols-7 gap-1 mb-2">
        <div
          class="text-xs day text-center px-0.5 py-1 font-bold rounded transition-all border-white border-solid border-1 trello-shadow"
          v-for="(dn, index) in dayNames"
          :key="index"
        >
          {{ dn }}
        </div>
      </div>
      <div class="calendar-grid grid grid-cols-7 gap-1">
        <button
          class="text-xs day text-center text-white font-bold rounded opacity-90 border border-white border-solid border-1 trello-shadow"
          v-for="(day, index) in generateCalendarDays(currentYear, currentMonth)"
          :key="index"
        >
          <div
            class="rounded px-0.5 py-1 transition-all"
            :class="{
              'not-current bg-gray-300 hover:bg-gray-400': day.type !== 'current',
              'current bg-blue-600 hover:bg-blue-700': day.type === 'current',
              'today bg-green-400 hover:bg-green-500':
                day.day === currentDay && day.type === 'current',
            }"
          >
            {{ day.day }}
          </div>
        </button>
      </div>
    </div>
  </div>
</template>
<style></style>
