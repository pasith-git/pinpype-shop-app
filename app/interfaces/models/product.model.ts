import type Brand from "./brand.model";
import type Category from "./category.model";
import type DataTable from "./dataTable.model";
import type ProductType from "./productType.model";

export default interface Product extends DataTable {
  id: number;
  name: string;
  product_brand_id?: number;
  product_category_id?: number;
  product_type_id?: number;
  description?: string;
  shop_package_payment_id?: number;
  is_deleted?: boolean;
  product_brand?: Brand;
  product_category?: Category;
  product_type?: ProductType;
  is_active: boolean | string;
}
