import type DataTable from "./dataTable.model";

export default interface Currency extends DataTable {
  id: number;
  name: string;
  symbol: string;
}
