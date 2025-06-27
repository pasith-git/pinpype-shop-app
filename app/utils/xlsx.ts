import _ from "lodash";
import dayjs from "@/helpers/dayjs.helper";
import * as XLSX from "xlsx";

export function exportTableToExcel(tableSelector: string, filename = "reports") {
  const table = document.querySelector(tableSelector);

  const worksheet = XLSX.utils.table_to_sheet(table);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename + "_" + dayjs().format("YYYYMMDD_HHmmss") + ".xlsx";

  link.click();

  URL.revokeObjectURL(url);
}

/* function nestedData(data: any[]) {
  const primative = data.map((data) => {
    const { parent_menu, sub_menus, permission, ...primaryData } = data || {};
    const result = [primaryData];
    result.push(parent_menu);
    result.push(...sub_menus);
    result.push(permission);
    return result;
  });

  return primative;
} */

export function exportTableToExcelFromJson(
  data: any[],
  filename = "report",
  headers: string[][] = [[]],
) {
  const wb = XLSX.utils.book_new();
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet([]);
  XLSX.utils.sheet_add_aoa(ws, headers);
  XLSX.utils.sheet_add_json(ws, data, { origin: "A2", skipHeader: true });
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

  XLSX.writeFile(wb, filename + ".xlsx");
}

export function generateBlobExcelFromJson(
  data: any[],
  filename = "reports",
  headers: string[][] = [[]],
) {
  const wb = XLSX.utils.book_new();
  const ws: XLSX.WorkSheet = XLSX.utils.json_to_sheet([]);
  XLSX.utils.sheet_add_aoa(ws, headers);
  XLSX.utils.sheet_add_json(ws, data, { origin: "A2", skipHeader: true });
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

  const excelBinary = XLSX.write(wb, {
    bookType: "xlsx",
    type: "array",
  });

  const blob = new Blob([excelBinary], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  return blob;
}
