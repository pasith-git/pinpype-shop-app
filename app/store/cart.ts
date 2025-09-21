import _ from "lodash";
import { defineStore } from "pinia";
import type ProductExtraOption from "~/interfaces/models/productExtraOption.model";
import type ProductStock from "~/interfaces/models/productStock.model";
import { toRaw } from "vue";

export type CartItem = {
  id: number;
  quantity: number;
  active_price: number;
  base: ProductStock;
  data_extra_options: Record<number, ProductExtraOption>;
};

function deepToRaw<T>(obj: T): T {
  if (obj && typeof obj === "object") {
    return Array.isArray(obj)
      ? (obj.map((item) => deepToRaw(item)) as any)
      : (Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, deepToRaw(v)])) as any);
  }
  return toRaw(obj) as T;
}

export const useCartStore = defineStore("cart", {
  state: () => ({
    orderRef: null as string | null,
    data: {} as { [key: string]: CartItem },
    data_extra_options: {} as { [key: number]: Record<number, ProductExtraOption> },
    status: null as string | null,
    received_amount: 0,
    change: 0,
  }),
  getters: {
    totalItems(state) {
      return Object.values(state.data).reduce((total, item) => total + item.quantity, 0);
    },
    totalPrice(state) {
      return Object.values(state.data).reduce((total, item) => total + item.active_price, 0);
    },
  },
  actions: {
    calculateExtraOptionTotal(data_extra_options: Record<number, ProductExtraOption>): number {
      return Object.values(data_extra_options).reduce((total, option) => {
        return total + option.price * (option.quantity || 1);
      }, 0);
    },

    updateBaseExtraOptions(id: number, quantity: number, data_extra_option_key: number) {
      const existingItem = this.data_extra_options[id]?.[data_extra_option_key];
      if (existingItem?.quantity != undefined) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > 0) {
          existingItem.quantity = newQuantity;
        }
      }
    },

    updateActiveExtraOptions(id: string, quantity: number, data_extra_option_key: number) {
      if (!this.data[id]) return;
      const existingItem = this.data[id]?.data_extra_options[data_extra_option_key];
      if (existingItem?.quantity != undefined) {
        const newQuantity = existingItem.quantity + quantity;
        if (newQuantity > 0) {
          existingItem.quantity = newQuantity;
          this.data[id].active_price =
            this.data[id].base.price * this.data[id].quantity +
            this.calculateExtraOptionTotal(this.data[id]?.data_extra_options) *
              this.data[id].quantity;
        }
      }
    },

    updateInitBaseExtraOptions(
      product_id: number,
      product_extra_option_id: number,
      value: ProductExtraOption,
    ) {
      const exists = this.data_extra_options[product_id]?.[product_extra_option_id];
      if (exists) {
        const updated = { ...this.data_extra_options[product_id] };
        delete updated[product_extra_option_id];
        this.data_extra_options[product_id] = updated;
      } else {
        this.data_extra_options[product_id] = {
          ...(this.data_extra_options[product_id] || {}),
          [product_extra_option_id]: {
            ...value,
          },
        };
      }
    },

    addItem(
      id: number,
      base: ProductStock,
      quantity = 1,
      product_extra_options = {} as Record<number, ProductExtraOption>,
    ) {
      const activeId = `${this.getId(id, product_extra_options)}`;
      const existingItem = this.data[activeId];
      if (existingItem) {
        existingItem.quantity += quantity;
      } else {
        if (quantity + this.getActiveQuantity(base) > base.quantity) return;
        const raw_product_extra_options = deepToRaw(product_extra_options);

        this.data[`${this.getId(id, product_extra_options)}`] = {
          id,
          base,
          quantity,
          active_price:
            base.price * quantity + this.calculateExtraOptionTotal(raw_product_extra_options),
          data_extra_options: structuredClone(raw_product_extra_options),
        };
      }
    },

    removePureItem(id: string) {
      delete this.data[id];
    },

    removeItem(id: number, product_extra_options = {} as Record<number, ProductExtraOption>) {
      delete this.data[`${this.getId(id, product_extra_options)}`];
    },

    updateQuantity(id: string, quantity: number) {
      const item = this.data[id];

      if (!item) return;

      const activeQuantity = item.base.quantity - this.getActiveOtherQuantity(id, item.base);

      if (item.quantity + quantity <= 0) {
        this.removePureItem(id);
      } else {
        item.quantity = quantity > activeQuantity ? activeQuantity : quantity;
        item.active_price =
          item.base.price * item.quantity +
          this.calculateExtraOptionTotal(item.data_extra_options) * item.quantity;
      }
    },

    getActiveQuantity(base: ProductStock): number {
      let totalQuantity = 0;
      const prefix = `${base.id}`;

      for (const key in this.data) {
        if (key.startsWith(prefix)) {
          totalQuantity += this.data[key]?.quantity || 0;
        }
      }

      return totalQuantity;
    },

    getActiveOtherQuantity(id: string, base: ProductStock): number {
      let totalQuantity = 0;
      const prefix = `${base.id}`;

      for (const key in this.data) {
        if (key.startsWith(prefix) && key !== id) {
          totalQuantity += this.data[key]?.quantity || 0;
        }
      }

      return totalQuantity;
    },

    updateQuantityEd(
      id: number,
      base: ProductStock,
      quantity: number,
      product_extra_options = {} as Record<number, ProductExtraOption>,
    ) {
      const key = this.getId(id, product_extra_options);
      const item = this.data[key];

      if (!item) {
        if (quantity > 0) {
          this.addItem(id, base, quantity, product_extra_options);
        }
        return;
      }

      const currentTotalQuantity = this.getActiveQuantity(base);
      const newTotalQuantity = currentTotalQuantity + quantity;

      if (item.quantity + quantity <= 0) {
        this.removeItem(id, product_extra_options);
      } else if (newTotalQuantity <= item.base.quantity) {
        item.quantity += quantity;
        item.active_price =
          item.base.price * item.quantity +
          this.calculateExtraOptionTotal(product_extra_options) * item.quantity;
      }
    },

    getId(id: number, options: Record<number, ProductExtraOption> = {}): string {
      const keys = Object.keys(options);
      if (keys.length === 0) return `${id}`;

      const parts = Object.entries(options)
        .sort(([a], [b]) => +a - +b)
        .map(([k, v]) => `${k}:${v.id}x${v.quantity}`);

      return `${id}-${parts.join("|")}`;
    },

    reset() {
      this.data = {};
      this.orderRef = null;
      this.status = null;
      this.data_extra_options = {};
      this.received_amount = 0;
      this.change = 0;
    },
  },
});
