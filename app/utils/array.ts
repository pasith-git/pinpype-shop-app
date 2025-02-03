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

type SortCriteria<T> = { key: keyof T; order: "asc" | "desc" | "" };

export function dynamicMultiSort<T>(array: T[], criteria: SortCriteria<T>[]): T[] {
  if (criteria.length === 0) return [...array];

  return [...array].sort((a, b) => {
    for (const { key, order } of criteria) {
      if (!order) continue;

      const valueA = a[key];
      const valueB = b[key];

      if (valueA < valueB) return order === "asc" ? -1 : 1;
      if (valueA > valueB) return order === "asc" ? 1 : -1;
    }
    return 0;
  });
}
