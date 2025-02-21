import type DataTable from "./dataTable.model";

export const telecomType = [
  { id: "all", name: "ທຸກປະເພດ" },
  { id: "prepaid", name: "ສະເພາະເບີມືຖືຕື່ມເງິນ" },
  { id: "no_prepaid", name: "ສະເພາະລາຍເດືອນ (ທຸກປະເພດບິນລາຍເດືອນ)" },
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
  { id: "BEE", name: "TPLUS" },
  { id: "BESTTEL", name: "BEST TELECOM" },
  { id: "ETL", name: "ETL" },
  { id: "LAOTEL", name: "LTC" },
  { id: "UNITEL", name: "UNITEL" },
];

export const telecomPendingProviders = [
  { id: " ", name: "ALL" },
  { id: "and t.pvdid ='BEE'", name: "TPLUS" },
  { id: "and t.pvdid ='BESTTEL'", name: "BEST TELECOM" },
  { id: "and t.pvdid ='ETL'", name: "ETL" },
  { id: "and t.pvdid ='LAOTEL'", name: "LTC" },
  { id: "and t.pvdid ='UNITEL'", name: "UNITEL" },
];

export default interface Telecom extends DataTable {
  transaction_id: string;
  request_date: Date;
  phone_no: string;
  amount: number;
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
  trxno: string;
  txtime: Date;
  cusid: string;
  custype: string;
  txamt: number;
  res_code: string;
  res_des: string;
  pvdid: string;
  provider?: string;
  records?: number;
  //
  readable_des?: string;
  readable_request_date?: string;
  readable_amount?: string;
  readable_status?: string;
  readable_remark?: string;
  readable_txtime?: string;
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
}
