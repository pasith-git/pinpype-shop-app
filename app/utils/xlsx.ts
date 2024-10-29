import _ from "lodash";
import * as XLSX from "xlsx";

export function exportTableToExcel(tableSelector: string, filename = "report.xlsx") {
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
  link.download = filename;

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

export function exportTableToExcelFromJson(data: any[], filename = "report.xlsx") {
  const worksheet = XLSX.utils.json_to_sheet(data);

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Sheet1");

  const excelBuffer = XLSX.write(workbook, { bookType: "xlsx", type: "array" });

  const blob = new Blob([excelBuffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;

  link.click();

  URL.revokeObjectURL(url);
}
