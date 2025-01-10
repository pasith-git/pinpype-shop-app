export default interface DataTable {
  no?: number | string;
  expand?: string;
  select?: string;
  actions?: string;
  update?: string;
  delete?: string;
  can_delete_row?: boolean;
}
