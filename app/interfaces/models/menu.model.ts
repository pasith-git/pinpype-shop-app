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
    created_at: string;
    updated_at: string;
    parent_menu?: Partial<Menu>;
    padding?: number;
    isToggle?: boolean;
    list: any[];
}
