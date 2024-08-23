import DataTable from "./dataTable.model";

interface User extends DataTable {
  id: number;
  name: string;
  email: string;
  role: string;
  department: string;
}

export default User;
