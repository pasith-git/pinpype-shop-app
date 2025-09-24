<script setup lang="tsx">
import { apiPath } from "~/constants/api.constant";
import type Guide from "~/interfaces/models/guide.model";
import { Icon } from "@iconify/vue";
import Image from "primevue/image";

type GuideStep = {
  data: Guide[];
};
const props = defineProps<GuideStep>();
</script>

<template>
  <div class="flex">
    <div class="guide-details" v-for="(data, i) in props.data" :key="i">
      <div class="flex items-center">
        <div class="guide-details__item w-[350px]">
          <div class="flex justify-center">
            <div class="font-bold text-sm rounded-[25px] material-shadow">
              <div
                class="bg-gray-400 p-[4px] flex justify-center items-center rounded-[25px] min-w-[30px] h-[30px] border border-solid border-white color-white"
              >
                {{ i + 1 }}
              </div>
            </div>
          </div>

          <div class="guide-details__image mt-2">
            <Image
              :preview="true"
              width="100%"
              height="225px"
              :src="`${$config.app.baseApiUri}${apiPath.image.read}?q=guides/original_${data.image_path}`"
              class="p-2 w-full trello-shadow rounded-md"
            />
          </div>
          <div class="guide-details__item__title text-center font-bold underline mt-1">
            {{ data.title }}
          </div>
          <div class="guide-details__item__description mt-2">
            <div v-html="data.description"></div>
          </div>
        </div>
        <div class="next mx-4" v-if="i !== props.data.length - 1">
          <Icon
            icon="streamline:arrow-up-1-solid"
            class="rotate-90"
            height="none"
            :style="{ width: '25px', height: '25px' }"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<style>
.guide-details .p-image-preview:hover > .p-image-preview-mask {
  background-color: rgba(0, 0, 0, 0.2);
}

.guide-details .guide-details__image img {
  object-fit: contain;
}

.guide-details a {
  text-decoration: underline;
  color: #0000ee;
}
</style>
