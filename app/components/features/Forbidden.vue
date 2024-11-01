<script setup lang="ts">
import Button from "primevue/button";
import { Icon } from "@iconify/vue";
import type Response from "@/interfaces/models/response.model";
import { useToast } from "@/lib/toast/useToast";
import message from "@/constants/message.constant";
import { usePreAuthStore } from "~/store/preAuth";
import { apiBaseUrl, apiPath } from "~/constants/api.constant";

const { addToast } = useToast();
const preAuthStore = usePreAuthStore();
const emits = defineEmits(["hide"]);

async function handleLogout() {
    const resLogout = await $fetch<Response<any>>(apiBaseUrl + apiPath.auth.logout, {
        ignoreResponseError: true,
        method: "post",
        credentials: "include",
    });

    if (!resLogout.errors) {
        addToast("Quit successfully" + "...", "error");
        emits("hide");
        setTimeout(() => {
            window.location.href = "/sign-in";
        }, 1000);
    } else {
        addToast(JSON.stringify(resLogout.errors), "error");
    }
}

</script>
<template>
    <div class="forbidden w-full h-full flex items-center justify-center">
        <div class="no-permissions-allowed flex flex-col justify-center items-center h-full pb-10">
            <span class="font-bold text-[2rem] text-center">Your account is unactivated!</span>
            <span class="font-bold text-center text-[1.5rem] text-[var(--default-semi-text)]">Please contact the
                administrator</span>
            <span class="mt-3 px-3 py-2 rounded-[50px] amazon-shadow">
                <Icon icon="mdi:user-block" class="user-block" />
            </span>
            <Button label="Submit" type="submit" class="mt-4 flex" severity="danger" @click="handleLogout">
                Quit
                <Icon icon="tabler:logout" height="none" :style="{ width: '25px', height: '25px' }" />
            </Button>
        </div>
    </div>
</template>
<style>
.user-block {
    color: #D11919;
    width: 2.5em;
    height: 2.5em;
}
</style>