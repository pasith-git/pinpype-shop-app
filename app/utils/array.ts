import dayjs from "~/helpers/dayjs.helper";
import type { DynamicFieldType } from "~/types/field";

type ObjectType = { [key: string]: any }; // Define a generic object type

export function filterArrayObjectByKey(
  array1: ObjectType[],
  array2: ObjectType[],
  key: string,
  findCommon: boolean = true,
): ObjectType[] {
  if (findCommon) {
    return array1.filter((obj1) => array2.some((obj2) => obj1[key] === obj2[key]));
  } else {
    return array1.filter((obj1) => !array2.some((obj2) => obj1[key] === obj2[key]));
  }
}

type SortOrder = "asc" | "desc" | undefined;

interface SortCriteria<T> {
  key: string;
  order: SortOrder;
}

function getNestedValue<T>(obj: T, path: string): any {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
}

export function dynamicMultiSort<T>(array: T[], criteria: SortCriteria<T>[]): T[] {
  if (criteria.length === 0) return [...array];

  return [...array].sort((a, b) => {
    for (const { key, order } of criteria) {
      if (!order) continue;

      const valueA = getNestedValue(a, key);
      const valueB = getNestedValue(b, key);

      if (valueA == null && valueB == null) continue;
      if (valueA == null) return order === "asc" ? -1 : 1;
      if (valueB == null) return order === "asc" ? 1 : -1;

      if (valueA < valueB) return order === "asc" ? -1 : 1;
      if (valueA > valueB) return order === "asc" ? 1 : -1;
    }
    return 0;
  });
}

export function dynamicFilter<T extends { [key: string]: any }>(
  data: T[],
  filters: {
    name: string;
    value: any;
    type: DynamicFieldType;
    format?: string;
  }[],
) {
  return data.filter((v) => {
    return filters.every((filter) => {
      if (filter.value) {
        const fieldValue = getNestedValue(v, filter.name);

        if (filter.type === "string") {
          return toSafeString(fieldValue)
            .toLowerCase()
            .includes(toSafeString(filter.value).toLowerCase());
        }

        if (filter.type === "number") {
          return toSafeString(fieldValue)
            .toLowerCase()
            .includes(toSafeString(filter.value).toLowerCase());
        }

        if (filter.type === "date") {
          const arrValue = filter.value as any[];
          if (arrValue.length === 2) {
            return dayjs(fieldValue as any, filter.format).isBetween(
              dayjs(arrValue[0]),
              dayjs(arrValue[1]),
            );
          }
          return false;
        }
      }
      return true;
    });
  });
}
