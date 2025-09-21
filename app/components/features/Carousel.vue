<script setup lang="tsx">
import "vue3-carousel/carousel.css";
import { Carousel, Slide, Pagination, Navigation } from "vue3-carousel";

type CarouselProps = {
  list: any[];
};

const props = defineProps<CarouselProps>();

const carouselConfig = {
  itemsToShow: 2.5,
  wrapAround: true,
};
</script>

<template>
  <Carousel v-bind="carouselConfig">
    <Slide v-for="(v, i) in props.list" :key="i">
      <slot name="content" :item="v" :index="i"></slot>
    </Slide>
  </Carousel>
</template>

<style>
.carousel__viewport {
  padding-top: 5px;
  padding-bottom: 5px;
}
</style>
