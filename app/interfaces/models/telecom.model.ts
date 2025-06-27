import type DataTable from "./dataTable.model";

export const telecomType = [
  { id: "all", name: "ທຸກປະເພດ" },
  { id: "prepaid", name: "ສະເພາະເບີມືຖືຕື່ມເງິນ" },
  { id: "no_prepaid", name: "ສະເພາະລາຍເດືອນ (ທຸກປະເພດບິນລາຍເດືອນ)" },
];

export const telecomRefundedType = [
  { id: "ALL", name: "ທຸກປະເພດ" },
  { id: "PREPAID", name: "ສະເພາະເບີມືຖືຕື່ມເງິນ" },
  { id: "POSTPAID", name: "ສະເພາະເບີມືຖືລາຍເດືອນ" },
  { id: "NO_PREPAID", name: "ທູກປະເພດ ຍົກເວັ້ນເບີຕື່ມເງິນ" },
];

export const telecomPaidType = [
  { id: "ALL", name: "ທຸກປະເພດ" },
  { id: "PREPAID", name: "ສະເພາະເບີມືຖືຕື່ມເງິນ" },
  { id: "POSTPAID", name: "ສະເພາະເບີມືຖືລາຍເດືອນ" },
  { id: "NO_PREPAID", name: "ທູກປະເພດ ຍົກເວັ້ນເບີຕື່ມເງິນ" },
  { id: "Other", name: "ອື່ນໆ" },
];

export const telecomStatus = [
  { id: "all", name: "ທຸກສະຖານະ", remark: "all", color: "" },
  {
    id: "success",
    name: "ທຸກລາຍການສຳເລັດ",
    remark: "successfully",
    status: "success",
    color: "#2ECD6E",
  },
  {
    id: "failed",
    name: "ທຸກລາຍການບໍ່ສຳເລັດ",
    remark: "Contact Bill Payment",
    status: "Contact Bill Payment",
    color: "#F70000",
  },
  {
    id: "waiting",
    name: "ທຸກລາຍການລໍຖ້າການກວດສອບ (ຈາກບໍລິສັດ)",
    remark: "Waiting",
    status: "Waiting",
    color: "#FF7800",
  },
  {
    id: "refunded",
    name: "ທຸກລາຍການທີ່ສົ່ງເງິນຄືນ",
    remark: "refunded",
    status: "refunded",
    color: "#08A9F4",
  },
];

export const telecomStatusDetail = [
  {
    id: "success",
    name: "ທຸກລາຍການສຳເລັດ",
    remark: "successfully",
    status: "success",
    color: "#2ECD6E",
  },
  {
    id: "failed",
    name: "ທຸກລາຍການບໍ່ສຳເລັດ",
    remark: "Contact Bill Payment",
    status: "Contact Bill Payment",
    color: "#F70000",
  },
  {
    id: "waiting",
    name: "ທຸກລາຍການລໍຖ້າການກວດສອບ (ຈາກບໍລິສັດ)",
    remark: "Waiting",
    status: "Waiting",
    color: "#FF7800",
  },
  {
    id: "refunded",
    name: "ທຸກລາຍການທີ່ສົ່ງເງິນຄືນ",
    remark: "refunded",
    status: "refunded",
    color: "#08A9F4",
  },
  {
    id: "reversed",
    name: "ລະບົບສົ່ງເງິນຄືນພາຍໃນມື້",
    remark: "reversed",
    status: "reversed",
    color: "#FDAB3D",
  },
];

export const telecomProviders = [
  { id: "TPLUS", name: "TPLUS" },
  { id: "BESTTEL", name: "BEST TELECOM" },
  { id: "ETL", name: "ETL" },
  { id: "LAOTEL", name: "LTC" },
  { id: "UNITEL", name: "UNITEL" },
];

export const telecomPaidProviders = [
  { id: "BESTTEL", name: "BESTTEL" },
  { id: "ETL", name: "ETL" },
  { id: "LAOSATTEL", name: "LAOSATTEL" },
  { id: "LAOTEL", name: "LAOTEL" },
  { id: "PTL", name: "PTL" },
  { id: "TPLUS", name: "TPLUS" },
  { id: "UNITEL", name: "UNITEL" },
];

export const telecomUploadedProviders = [
  { id: "TPLUS", name: "TPLUS" },
  { id: "BESTTEL", name: "BEST TELECOM" },
  { id: "ETL", name: "ETL" },
  { id: "LAOTEL", name: "LTC" },
  { id: "UNITEL", name: "UNITEL" },
];

export const telecomComparedProviders = [
  { id: "TPLUS", name: "TPLUS" },
  { id: "ETL", name: "ETL" },
  { id: "LTC", name: "LTC" },
  { id: "UNI", name: "UNITEL" },
  { id: "BCEL", name: "BCEL" },
];

export const telecomReconcileProviders = [
  { id: "TPLUS", name: "TPLUS" },
  { id: "ETL", name: "ETL" },
  { id: "LTC", name: "LTC" },
  { id: "UNI", name: "UNITEL" },
];

export const telecomReconcileReadableProviders = {
  TPLUS: "TPLUS",
  ETL: "ETL",
  LTC: "LTC",
  UNI: "UNITEL",
};

export const telecomCheckingProviders = [
  { id: "TPLUS", name: "TPLUS" },
  { id: "BESTTEL", name: "BEST TELECOM" },
  { id: "ETL", name: "ETL" },
  { id: "LAOTEL", name: "LTC" },
  { id: "UNITEL", name: "UNITEL" },
  { id: "BCEL", name: "BCEL" },
];

export const telecomPendingProviders = [
  { id: "ALL", name: "ALL" },
  { id: "TPLUS", name: "TPLUS" },
  { id: "BESTTEL", name: "BEST TELECOM" },
  { id: "ETL", name: "ETL" },
  { id: "LAOTEL", name: "LTC" },
  { id: "UNITEL", name: "UNITEL" },
];

export default interface Telecom extends DataTable {
  transaction_id: string;
  request_date: Date;
  phone_no: string;
  amount: number | string;
  mistake: string;
  types: string;
  provider_code: string;
  date_log: Date;
  readable_date_log?: string;
  phone_type: string;
  statement_bill_no: string;
  type_code: string;
  status: string;
  remark: string;
  //
  bill_no: string;
  payment_date: string;
  payment_type: string;
  statement_no: string;
  refund_no: string;
  account_no: string;
  //refunded
  trxno: string;
  txtime: Date;
  txtime_number: number;
  cusid: string;
  custype: string;
  txamt: number;
  res_code: string;
  res_des: string;
  pvdid: string;
  provider?: string;
  records?: number;
  //paid
  readable_fee?: string;
  fee: number;
  fccref: string;
  //
  readable_des?: string;
  readable_request_date?: string;
  readable_amount?: string;
  readable_status?: string;
  readable_remark?: string;
  readable_txtime?: string;
  file_name?: string;
  description?: object | string;
  details: TelecomReconcile;
}

export interface TelecomComparedFile extends DataTable {
  mismatches: string;
  telecom_partner_reconcile_length: number;
  telecom_mismatch_length: number;
  telecom_mismatch_items: Telecom[];
  telecom_imported_items: Telecom[][];
}

export interface TelecomComparedFileFile extends DataTable {
  mismatches: Telecom[];
}

export interface TelecomReconcile extends Telecom {
  trxno: string;
  txtime: Date;
  cusid: string;
  custype: string;
  txamt: number;
  pvdid: string;
  file_name: string;
  status: string;
  description: object;
}

export interface TelecomUploadedFile extends DataTable {
  ymd: string;
  provider: string;
  file_name: string;
  status: string;
  readable_ymd?: string;
}

export interface IncorrectTelecom extends DataTable {
  data: Telecom[];
  total: Telecom[];
}

export interface PendingTelecom extends DataTable {
  body: Telecom[];
}

export interface TelecomDetails {
  headers: any;
  body: Telecom[];
  data: Telecom[];
  summary: Telecom;
}
