import type DataTable from "./dataTable.model";
import type Product from "./product.model";
import type ProductGallery from "./productGallery.model";
import type Size from "./size.model";

export default interface ProductStock extends DataTable {
  id: number;
  base_product_id: number;
  quantity: number;
  readable_quantity: string;
  price: number;
  readable_price: string;
  product_size_id?: number;
  description?: string;
  shop_package_payment_id?: number;
  product_image_path?: string;
  product_image_file_name?: string;
  is_active: boolean;
  is_deleted?: boolean;
  base_product: Product;
  product_size?: Size;
  product_galleries: ProductGallery[];
}
