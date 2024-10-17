<script lang="ts" setup>
import { Icon } from "@iconify/vue";
</script>
<template>
    <div class="no-permissions-allowed flex flex-col justify-center items-center h-full pb-10">
        <span class="font-bold text-[1.25rem] text-center">You dont have permissions access to this page!</span>
        <span class="mt-2">
            <Icon icon="teenyicons:calendar-no-access-solid" class="no-access" />
        </span>
    </div>
</template>
<style>
.no-access {
    color: #D11919;
    width: 2.5em;
    height: 2.5em;
}
</style>