import type DataTable from "./dataTable.model";
import type ProductExtraOption from "./productExtraOption.model";
import type ProductStock from "./productStock.model";
import type { Table } from "./table.model";
import type User from "./user.model";

export const orderStatusSelectors = [
  { id: "PENDING", name: "PENDING" },
  { id: "SUCCESS", name: "SUCCESS" },
  { id: "FAILED", name: "FAILED" },
  { id: "DEFERRED", name: "DEFERRED" },
];

export const orderPaymentTypeSelectors = [
  { id: "CASH", name: "CASH" },
  { id: "CREDIT_CARD", name: "CREDIT_CARD" },
  { id: "BANK_TRANSFER", name: "BANK_TRANSFER" },
];

export type SortOrder = "asc" | "desc";

export interface Order extends DataTable {
  id: number;
  order_id: string;
  total_price: number;
  readable_total_amount?: string;
  readable_received_amount?: string;
  total_amount: number;
  description?: string | null;
  payment_type: string;
  received_amount: number;
  operated_at: string;
  is_deleted: boolean;
  operated_id: number;
  table_id?: number;
  customer_id: number;
  total_price_with_vat: number;
  vat_id: number;
  status: string;
  order_items: OrderItem[];
  table?: Table;
  operate: User;
  changes?: number;
  vat_rate?: number;
  product_count?: number;
  readable_changes?: number;
  readable_vat_rate?: string;
  print_bill?: string;
}

export interface OrderItem extends DataTable {
  order_id: number;
  latest_stock: number;
  quantity: number;
  product_id: number;
  price: number;
  order: Order;
  product: ProductStock;
  order_item_extra_options: OrderItemExtraOption[];
  total_price?: number;
}

export interface OrderItemExtraOption extends DataTable {
  id: number;
  order_item_id: number;
  price: number;
  quantity: number;
  product_extra_option_id: number;
  product_extra_option: ProductExtraOption;
}
/*     CASH,
    CREDIT_CARD,
    BANK_TRANSFER, */

/*   PENDING,
      SUCCESS,
      FAILED,
      DEFERRED, */

export const orderStatusColors: Record<string, { background: string; hover: string }> = {
  SUCCESS: { background: "#4caf50", hover: "#66bb6a" },
  PENDING: { background: "#ff9800", hover: "#ffb74d" },
  CANCEL: { background: "#f44336", hover: "#e57373" },
  DEFERRED: { background: "#9e9e9e", hover: "#bdbdbd" },
};
