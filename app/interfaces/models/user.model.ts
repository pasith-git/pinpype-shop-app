import type DataTable from "./dataTable.model";

export default interface User extends DataTable {
  id: number;
  name: string;
  email: string;
  role: string;
  department: string;
}
