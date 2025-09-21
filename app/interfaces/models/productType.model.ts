import type DataTable from "./dataTable.model";

export default interface ProductType extends DataTable {
  id: number;
  name: string;
  description?: string;
  shop_package_payment_id?: number;
  logo_image_path?: string;
  logo_image_file_name?: string;
  is_deleted?: boolean;
}
