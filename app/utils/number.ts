import dayjs from "@/helpers/dayjs.helper";
export function formatNumber(num: number) {
  const inputNumber = num || 0;
  let formattedNum = inputNumber.toFixed(2);
  return formattedNum.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function generateLoanDocumentNumber(branchCode: string): string {
  const prefix = "B-LOAN";

  const dateString = dayjs().format("YYYYMMDD");

  const uniqueNumber = Math.floor(100000 + Math.random() * 900000);

  return `${prefix}-${dateString}-${branchCode}-${uniqueNumber}`;
}
