import dayjs from "@/helpers/dayjs.helper";
export function formatNumber(num: number | string) {
  if (typeof num === "string") num = Number(num);
  const inputNumber = num || 0;
  let formattedNum = inputNumber.toFixed(2);
  return formattedNum.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function generateLoanDocumentNumber(branchCode: string): string {
  const prefix = "BCEL Bill Payment";

  const dateString = dayjs().format("YYYYMMDD");

  const uniqueNumber = Math.floor(100000 + Math.random() * 900000);

  return `${prefix}-${dateString}-${branchCode}-${uniqueNumber}`;
}

export function getSerialNumber(index: number, currentPage: number, pageSize: number): number {
  const offset = (currentPage - 1) * pageSize;
  return offset + index + 1;
}

export function toRoman(num: number): string {
  const romanNumerals: { [key: number]: string } = {
    1000: "M",
    900: "CM",
    500: "D",
    400: "CD",
    100: "C",
    90: "XC",
    50: "L",
    40: "XL",
    10: "X",
    9: "IX",
    5: "V",
    4: "IV",
    1: "I",
  };

  let result = "";
  for (const value of Object.keys(romanNumerals)
    .map(Number)
    .sort((a, b) => b - a)) {
    while (num >= value) {
      result += romanNumerals[value];
      num -= value;
    }
  }

  return result;
}
