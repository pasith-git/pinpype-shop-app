import type DataTable from "./dataTable.model";

export default interface Menu extends DataTable {
  id: number;
  title: string;
  url?: string;
  icon?: string | null;
  order_number: number;
  parent_id?: number | null;
  permission_id?: number | null;
  level: number;
  parent_menu?: Partial<Menu>;
  sub_menus?: Menu[];
  padding?: number;
  is_deleted: number;
  is_active: number;
  isToggle?: boolean;
  group_name?: string;
  list: Menu[];
}
