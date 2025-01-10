import type DataTable from "./dataTable.model";

export default interface ModificationDocument extends DataTable {
  providerGroup: string;
  providerCode: string;
  fccref?: string | null;
  consumerNo?: string | null;
  branchName: string;
  paidDate?: Date | null;
  paidAmount: string;
  formDate: Date;
  userId?: string | null;
  receiptDate?: Date | null;
  status: string;
  refundDate?: Date | null;
  fccrefRefund?: string | null;
  remark?: string | null;
  dateLog?: Date | null;
  adjustOption?: string | null;
  pathFile: string;
  avisFile?: string | null;
  userCreate?: string | null;
  contractId?: string | null;
  contractName?: string | null;
  contractOption?: string | null;
  signContractDate?: string | null;
  endContractDate?: string | null;
  tel?: string | null;
  feeCharge: string;
  feeRef: number;
  adjustRemark?: string | null;
  effectiveDate?: string | null;
  /* additionals */
  no?: number;
  readable_status?: string;
  readable_readable_log?: string | null;
  readable_paid_amount?: string;
  readable_contract_option?: string | null;
  readable_sign_contract_date?: string | null;
  readable_end_contract_date?: string | null;
}

export const modificationDocumentStatus = [
  { id: "ALL", name: "ລາຍການທັງໝົດ" },
  { id: "Y", name: "ສໍາເລັດເເລ້ວ", remark: "ດັດເເກ້ ສໍາເລັດເເລ້ວ" },
  { id: "T", name: "ລໍຖ້າລົງບັນຊີ", remark: "ກໍາລັງ ລໍຖ້າລົງບັນຊ" },
  { id: "P", name: "ສົ່ງໃຫ້ບໍລິສັດແລ້ວ", remark: null },
];

export const modificationDocumentAdjustOptions = [
  { id: "ຍົກເລີກພາຍໃນມື້", name: "ຍົກເລີກພາຍໃນມື້" },
  { id: "ບໍລິສັດຮັບສົ່ງເງິນຄືນເອງ", name: "ບໍລິສັດຮັບສົ່ງເງິນຄືນເອງ" },
  { id: "ຍ້າຍໄປເລກທີ່ຖືກຕ້ອງ", name: "ຍ້າຍໄປເລກທີ່ຖືກຕ້ອງ" },
  { id: "ລົງບັນຊີດັດແກ້ສົ່ງເງິນຄືນ", name: "ລົງບັນຊີດັດແກ້ສົ່ງເງິນຄືນ" },
];

export const contractType = [
  { id: "NEW", name: "ເຊັນສັນຍາໃໝ່" },
  { id: "RENEW", name: "ຕໍ່ສັນຍາໃໝ່" },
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

export function generateContractDocumentReadableStatus(status: string) {
  let result = {
    status: "",
    context: "",
    colorCode: "",
  };
  result.status;
  switch (status) {
    case "NEW":
      {
        result = { ...result, context: "ເຊັນສັນຍາໃໝ່", colorCode: "#52BE80" };
      }
      break;
    case "RENEW":
      {
        result = { ...result, context: "ຕໍ່ສັນຍາໃໝ່", colorCode: "#5DADE2" };
      }
      break;
  }
  return result;
}
