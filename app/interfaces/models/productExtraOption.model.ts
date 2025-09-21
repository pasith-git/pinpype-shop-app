import type Category from "./category.model";
import type DataTable from "./dataTable.model";
import type { WithReadable } from "./feature.model";
import type { OrderItemExtraOption } from "./order.model";

interface BaseProductExtraOption extends DataTable {
  id: number;
  label?: string;
  icon?: string;
  name: string;
  product_extra_option_id: number;
  product_extra_option: OrderItemExtraOption;
  price: number;
  product_category_id: number;
  product_category: Category;
  shop_package_payment_id: number;
  quantity?: number;
}

export default interface ProductExtraOption extends WithReadable<BaseProductExtraOption> {}
