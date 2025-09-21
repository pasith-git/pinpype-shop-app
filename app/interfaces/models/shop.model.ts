import type DataTable from "./dataTable.model";
import type ShopTrackingUser from "./shopTrackingUser.model";

export default interface Shop extends DataTable {
  id: number;
  name: string;
  type: string;
  status: string;
  description?: string;
  location?: string;
  latitude?: string;
  longitude?: string;
  invite_user?: string;
  remove_user?: string;
  shop_tracking_user: ShopTrackingUser;
  shop_code: string;
}

export const shopTypeSelectors = [
  { id: "branch", name: "branch" },
  { id: "shop", name: "shop" },
];
