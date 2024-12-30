import type DataTable from "./dataTable.model";

export default interface ModificationDocument extends DataTable {
  providerGroup: string;
  providerCode: string;
  fccref: string;
  consumerNo: string;
  branchName: string;
  paidDate: Date;
  paidAmount: string;
  formDate: Date;
  userId: string;
  receiptDate: Date;
  status: string;
  refundDate?: Date | null;
  fccrefRefund?: string | null;
  remark?: string | null;
  dateLog: Date;
  adjustOption: string;
  pathFile: string;
  avisFile?: string | null;
  userCreate?: string | null;
  contractId?: string | null;
  contractName?: string | null;
  contractOption?: string | null;
  signContractDate?: Date | null;
  endContractDate?: Date | null;
  tel?: string | null;
  feeCharge: string;
  feeRef: number;
  adjustRemark?: string | null;
  effectiveDate?: string | null;
  /* additionals */
  readable_status?: string;
  readable_paid_amount?: string;
  readable_date_log?: string | null;
}

export const modificationDocumentStatus = [
  { id: "ALL", name: "ລາຍການທັງໝົດ" },
  { id: "Y", name: "ສໍາເລັດເເລ້ວ" },
  { id: "T", name: "ລໍຖ້າລົງບັນຊີ" },
  { id: "P", name: "ສົ່ງໃຫ້ບໍລິສັດແລ້ວ" },
];

export function generateModificationDocumentReadableStatus(status: string) {
  let result = {
    status: "",
    context: "",
    colorCode: "",
  };
  result.status;
  switch (status) {
    case "Y":
      {
        result = { ...result, context: "ສໍາເລັດເເລ້ວ", colorCode: "#52BE80" };
      }
      break;
    case "T":
      {
        result = { ...result, context: "ລໍຖ້າລົງບັນຊີ", colorCode: "#EB984E" };
      }
      break;
    case "P":
      {
        result = { ...result, context: "ສົ່ງໃຫ້ບໍລິສັດແລ້ວ", colorCode: "#5DADE2" };
      }
      break;
  }
  return result;
}
