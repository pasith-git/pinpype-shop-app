import type DataTable from "./dataTable.model";

export default interface PartnerMappedColumn extends DataTable {
  id: number;
  partner_name: string;
  column_name: string;
  mapped_column_name: Date;
  column_format_value?: string;
  column_format_type?: string;
}
