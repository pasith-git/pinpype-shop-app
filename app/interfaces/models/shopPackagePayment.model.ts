import type DataTable from "./dataTable.model";

export default interface ShopPackagePayment extends DataTable {
  id: number;
  shop_package_id: number;
  expired_at: string;
  readable_expired_at?: string;
}
