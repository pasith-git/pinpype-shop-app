import type DataTable from "./dataTable.model";
import type ShopTrackingUser from "./shopTrackingUser.model";

export default interface ShopTracking extends DataTable {
  id: number;
  name: string;
  description?: string;
  status: string;
  type: string;
  shop_tracking_user: ShopTrackingUser;
  shop_code: string;
}
