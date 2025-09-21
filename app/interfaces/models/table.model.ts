import type DataTable from "./dataTable.model";
import type { Order } from "./order.model";
import type User from "./user.model";

export interface Table extends DataTable {
  id: number;
  name: string;
  description?: string;
  shop_tracking_id: number;
  shop_package_payment_id: number;
  is_deleted: number;
  orders: Order[];
}
