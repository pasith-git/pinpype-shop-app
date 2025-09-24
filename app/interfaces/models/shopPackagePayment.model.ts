import type DataTable from "./dataTable.model";
import type _Package from "./package.model";

export default interface ShopPackagePayment extends DataTable {
  id: number;
  name: string;
  shop_package_id: number;
  shop_package: _Package;
  expired_at: string;
  readable_expired_at?: string;
}
