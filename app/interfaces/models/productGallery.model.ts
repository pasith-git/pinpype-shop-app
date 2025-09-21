import type DataTable from "./dataTable.model";
import type ProductStock from "./productStock.model";

export default interface ProductGallery extends DataTable {
  id: number;
  title: string;
  product_id: string;
  description?: string;
  shop_package_payment_id?: number;
  image_path?: string;
  image_file_name?: string;
  is_deleted?: boolean;
  is_active?: boolean;
  product?: ProductStock;
}
