import type { Row } from "@tanstack/vue-table";
import _ from "lodash";
import Null from "~/components/feature/Null.vue";
import dayjs from "~/helpers/dayjs.helper";
import type { Order } from "~/interfaces/models/order.model";
import type ProductStock from "~/interfaces/models/productStock.model";

export interface BreadcrumbList {
  name: string;
  url: string | null;
  seperator?: boolean | null;
  onlyIcon?: string;
}

export function safeGet<T>(getter: () => T, fallback: T): T {
  try {
    const result = getter();
    return result ?? fallback;
  } catch {
    return fallback;
  }
}

export function buildField<T>(
  condition: any,
  getter: () => T,
  builder: (v: T) => any = (v) => v,
  fallback: any = "",
) {
  if (!condition) return fallback;
  const value = safeGet(getter, fallback);
  return builder(value);
}

export function checkUnmatchedCell(value: any) {
  return value != "Unmatched" ? value || h(Null) : h("div", { class: `unmatched` }, "Unmatched");
}

export function generateBreadcrumb(breadcrumbs: BreadcrumbList[]): BreadcrumbList[] {
  return breadcrumbs.map((breadcrumb, index) => {
    return {
      ...breadcrumb,
      name: _.capitalize(breadcrumb.name),
      url: breadcrumb.url,
      seperator: index === breadcrumbs.length - 1 ? null : true,
    };
  });
}

export function getUserAgentInfo(ua: string): string {
  const platform: string = navigator.platform;

  const browserMatch = ua.match(/chrome|firefox|safari|edge|opera/i);
  const browser: string = browserMatch ? browserMatch[0] : "Unknown Browser";

  return `Browser: ${browser}, Platform: ${platform}, User-Agent: ${ua}`;
}

export function getRowRange<T>(rows: Array<Row<T>>, idA: string, idB: string) {
  const range: Array<Row<T>> = [];
  let foundStart = false;
  let foundEnd = false;
  for (let index = 0; index < rows.length; index += 1) {
    const row: any = rows[index];
    if (row.id === idA || row.id === idB) {
      if (foundStart) {
        foundEnd = true;
      }
      if (!foundStart) {
        foundStart = true;
      }
    }

    if (foundStart) {
      range.push(row);
    }

    if (foundEnd) {
      break;
    }
  }
  return range;
}

export function combineUrl(...parts: (string | undefined | null)[]): string {
  return parts
    .filter((part) => !!part)
    .map((part) => part!.replace(/^\/+|\/+$/g, ""))
    .join("/");
}

export function calculateOrderStats(orders: Order[]) {
  const today = dayjs().startOf("day"); // Start of today in UTC
  const yesterday = today.subtract(1, "day"); // Start of yesterday in UTC
  const thisWeek = today.startOf("week"); // Start of the current week (Sunday)
  const thisMonth = today.startOf("month"); // Start of the current month
  const thisYear = today.startOf("year"); // Start of the current year

  let totalOrders = 0;
  let totalPriceAll = 0;
  let totalOrdersToday = 0;
  let totalPriceToday = 0;
  let totalOrdersYesterday = 0;
  let totalPriceYesterday = 0;
  let totalOrdersThisWeek = 0;
  let totalPriceThisWeek = 0;
  let totalOrdersThisMonth = 0;
  let totalPriceThisMonth = 0;
  let totalOrdersThisYear = 0;
  let totalPriceThisYear = 0;

  orders
    .filter((order) => order.status === "SUCCESS")
    .forEach((order) => {
      const orderDate = dayjs.utc(order.created_at).tz(); // Parse UTC date
      // Calculate total orders and total price
      totalOrders++;
      totalPriceAll += order.total_price_with_vat;

      // Calculate today's orders and price
      if (orderDate.isSame(today, "day")) {
        totalOrdersToday++;
        totalPriceToday += order.total_price_with_vat;
      }

      // Calculate yesterday's orders and price
      if (orderDate.isSame(yesterday, "day")) {
        totalOrdersYesterday++;
        totalPriceYesterday += order.total_price_with_vat;
      }

      // Calculate this week's orders and price
      if (orderDate.isSameOrAfter(thisWeek)) {
        totalOrdersThisWeek++;
        totalPriceThisWeek += order.total_price_with_vat;
      }

      // Calculate this month's orders and price
      if (orderDate.isSameOrAfter(thisMonth)) {
        totalOrdersThisMonth++;
        totalPriceThisMonth += order.total_price_with_vat;
      }

      // Calculate this year's orders and price
      if (orderDate.isSameOrAfter(thisYear)) {
        totalOrdersThisYear++;
        totalPriceThisYear += order.total_price_with_vat;
      }
    });

  return {
    totalOrders,
    totalPriceAll,
    totalOrdersToday,
    totalPriceToday,
    totalOrdersYesterday,
    totalPriceYesterday,
    totalOrdersThisWeek,
    totalPriceThisWeek,
    totalOrdersThisMonth,
    totalPriceThisMonth,
    totalOrdersThisYear,
    totalPriceThisYear,
  };
}

export function calculateTopSellingProducts(orders: Order[]) {
  const successfulOrders = orders.filter((order) => order.status === "SUCCESS");

  const productQuantities: Record<
    string,
    { name: string; quantity: number; details: ProductStock }
  > = {};

  successfulOrders.forEach((order) => {
    order.order_items.forEach((detail) => {
      const { base_product: product } = detail.product;
      const productId = product.id;

      if (!productQuantities[productId]) {
        productQuantities[productId] = {
          name: product.name,
          details: detail.product,
          quantity: 0,
        };
      }

      productQuantities[productId].quantity += detail.quantity;
    });
  });

  const sortedProducts = Object.values(productQuantities)
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 10);

  return sortedProducts;
}

export function generateOrderRef(shopName: string): string {
  const formattedDate = dayjs().format("DDMMYY");

  const timestamp = dayjs().valueOf();

  const randomString = Math.random().toString(36).substring(2, 7);

  const orderRef = `${shopName}|${formattedDate}${timestamp}|${randomString}`;

  return orderRef;
}

export function getLocalStorage(
  key: string,
  type: "string" | "range_date" | "object" | "array" | "file",
): any {
  const stored = localStorage.getItem(key);
  if (stored) {
    switch (type) {
      case "string":
        {
          let parseStored = "";
          try {
            parseStored = JSON.parse(stored) || "";
            return parseStored;
          } catch (e) {
            return null;
          }
        }
        break;
      case "range_date":
        {
          let parseStored: any[] = [];
          try {
            parseStored = JSON.parse(stored);
          } catch (e) {
            return null;
          }

          if (
            parseStored?.length &&
            parseStored.length === 2 &&
            isValidDate(parseStored?.[0]) &&
            isValidDate(parseStored?.[1])
          ) {
            return [new Date(parseStored?.[0]), new Date(parseStored?.[1])];
          }
        }
        break;
      case "object":
        {
          let parsed = {};
          try {
            parsed = JSON.parse(stored);
            if (typeof parsed === "object" && parsed !== null) {
              return parsed;
            }
          } catch (e) {
            return null;
          }
        }
        break;
      case "array":
        {
          let parsed = [];
          try {
            parsed = JSON.parse(stored);
            if (Array.isArray(parsed)) {
              return parsed;
            }
          } catch (e) {
            return null;
          }
        }
        break;
      case "file":
        {
          let parsed: any = {};
          try {
            parsed = JSON.parse(stored);
            if (typeof parsed === "object" && parsed !== null) {
              let file: File | null = null;
              const blob = new Blob([parsed?.file_data], {
                type: parsed?.file_details?.type,
              });

              file = new File([blob], parsed?.file_details?.name, {
                type: parsed?.file_details?.type,
                lastModified: new Date().getTime(),
              });
              return file;
            }
          } catch (e) {
            return null;
          }
        }
        break;
    }
  }
  return null;
}

export function clearLocalStorage() {
  const keysToKeep = [
    /* "left_side_menu_list", */ "is_left_side_bar_expanded" /* , "active_tabs" */,
  ];

  const preserved: Record<string, string> = {};

  keysToKeep.forEach((key) => {
    const value = localStorage.getItem(key);
    if (value !== null) {
      preserved[key] = value;
    }
  });

  localStorage.clear();

  Object.entries(preserved).forEach(([key, value]) => {
    localStorage.setItem(key, value);
  });
}

export function toSafeString(value: unknown): string {
  try {
    if (typeof value === "string") {
      return value;
    }
    if (value === null || value === undefined) {
      return "";
    }
    if (typeof value === "object") {
      return JSON.stringify(value);
    }
    return String(value);
  } catch {
    return "";
  }
}

export function detectScreenSizeForDataTable(
  screenSize: number,
  columnSize: number,
  fixedSize: number,
) {
  return screenSize / columnSize - (screenSize >= 1920 ? fixedSize : 0);
}
