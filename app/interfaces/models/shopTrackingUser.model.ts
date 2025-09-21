import type DataTable from "./dataTable.model";
import type ShopPackagePayment from "./shopPackagePayment.model";
import type ShopTracking from "./ShopTracking.model";
import type User from "./user.model";

export default interface ShopTrackingUser extends DataTable {
  id: number;
  shop_tracking_id?: number;
  shop_package_payment_id: number;
  user_id: number;
  role_names: string[];
  status: string;
  shop_package_payment: ShopPackagePayment;
  shop_tracking: ShopTracking;
  invite_user?: string;
  remove_user?: string;
  get_shop_link?: string;
  user: User;
}
