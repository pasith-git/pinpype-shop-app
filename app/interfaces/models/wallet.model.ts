import type Currency from "./currency.model";
import type DataTable from "./dataTable.model";

export default interface Wallet extends DataTable {
  id: number;
  wallet_name: string;
  currency_id: number;
  currency: Currency;
  balance: number;
}
