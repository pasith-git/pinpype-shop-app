import type DataTable from "./dataTable.model";

export default interface Branch extends DataTable {
  branchCode: string;
  branchNameLA: string;
  branchNameEN: string;
}
