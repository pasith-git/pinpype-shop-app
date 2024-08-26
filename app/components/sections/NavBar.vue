<script setup lang="ts">
import IconField from 'primevue/iconfield';
import InputIcon from 'primevue/inputicon';
import InputText from 'primevue/inputtext';
import { ref } from 'vue';
const search = ref("")
</script>

<template>
    <div class="nav-bar flex min-h-[52.5px] st-shadow items-center">
        <div class="nav-bar-fixed w-full flex items-center mx-4">
            <div class="nav-bar-left-panel grow">
                <ul class="nav-bar-menu flex gap-1 font-bold">
                    <li class="nav-bar-item"><button>Home</button></li>
                    <span class="divider font-bold leading-none flex items-center">|</span>
                    <li class="nav-bar-item"><button>contact</button></li>
                </ul>
            </div>
            <div class="nav-bar-right-panel flex items-center">
                <IconField class="mr-2">
                    <InputIcon class="i-fa6-solid:magnifying-glass" />
                    <InputText v-model="search" placeholder="Search" />
                </IconField>
                <div class="user-options flex items-center">
                    <span class="i-fa6-regular:circle-user text-2xl" />
                </div>
            </div>
        </div>
    </div>
</template>
