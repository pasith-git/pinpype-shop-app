<script setup lang="ts">
import { Icon } from "@iconify/vue";
import _ from "lodash";
import Button from "primevue/button";
import ConfirmPopup from "primevue/confirmpopup";
import type Shop from "~/interfaces/models/shop.model";
import type ShopTrackingUser from "~/interfaces/models/shopTrackingUser.model";

type ShopProps = Partial<ShopTrackingUser> & {
  no: number;
};

const router = useRouter();
const route = useRoute();

const props = defineProps<ShopProps>();

const emits = defineEmits(["onAcceptingShop"]);

const confirm = useConfirm();

const confirm1 = (event) => {
  confirm.require({
    target: event.currentTarget,
    message: "Confirmation?",
    icon: "pi pi-exclamation-triangle",
    rejectProps: {
      label: "Cancel",
      severity: "secondary",
      outlined: true,
    },
    acceptProps: {
      label: "Confirm",
    },
    accept: () => {
      emits("onAcceptingShop", props);
    },
    reject: () => {},
  });
};
</script>
<template>
  <div class="menu-card p-4 amazon-shadow rounded-md relative">
    <ConfirmPopup></ConfirmPopup>
    <div
      class="absolute left-0 top-0 w-full h-full bg-black/25 rounded-md z-10 flex justify-center items-center"
      v-if="props?.status && props?.status === 'invite'"
    >
      <Button @click="confirm1($event)" label="Invitation"></Button>
    </div>
    <div1
      class="absolute right-0 top-0 mt-1.5 mr-2 font-bold text-sm rounded-[25px] material-shadow"
    >
      <div
        class="bg-gray-500 p-[4px] flex justify-center items-center rounded-[25px] min-w-[25px] h-[25px] border border-solid border-white color-white"
      >
        {{ props.no }}
      </div>
    </div1>
    <div class="header">
      <div class="wrapper flex items-center">
        <div class="icon mr-2 rounded-md flex p-1 text-white bg-[var(--default-bp-main-color)]">
          <Icon
            :icon="`solar:shop-outline`"
            height="none"
            :style="{ width: '25px', height: '25px' }"
          />
        </div>
        <div class="title font-bold truncate">{{ _.capitalize(props.shop_tracking?.name) }}</div>
      </div>
    </div>
    <div class="body mt-5">
      <button
        @click="router.push(`/orders/${route.params.pid}/${props.shop_tracking_id}`)"
        class="p-2 text-center w-full rounded-md bg-[#F4F5F9] border border-[#E0E1E9] border-solid hover:text-green-700 hover:border-green-500 transition-all"
      >
        {{ "Manage" }}
      </button>
    </div>
  </div>
</template>
