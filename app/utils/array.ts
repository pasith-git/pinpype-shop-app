type ObjectType = { [key: string]: any }; // Define a generic object type

export function filterArrayObjectByKey(
  array1: ObjectType[],
  array2: ObjectType[],
  key: string,
  findCommon: boolean = true,
): ObjectType[] {
  if (findCommon) {
    // Return common elements
    return array1.filter((obj1) => array2.some((obj2) => obj1[key] === obj2[key]));
  } else {
    // Return unique elements in array1 that are not in array2
    return array1.filter((obj1) => !array2.some((obj2) => obj1[key] === obj2[key]));
  }
}

/* sorting */

type SortOrder = "asc" | "desc";

type SortCriteria<T> = {
  key: keyof T;
  order: SortOrder;
};

export function dynamicMultiSort<T>(array: T[], criteria: SortCriteria<T>[]): T[] {
  const arrayWithIndex = array.map((item, index) => ({ item, index }));

  arrayWithIndex.sort((a, b) => {
    for (const { key, order } of criteria) {
      if (!order) continue;

      const aValue = a.item[key];
      const bValue = b.item[key];
      let comparison = 0;

      if (typeof aValue === "string" && typeof bValue === "string") {
        comparison = aValue.localeCompare(bValue);
      } else if (typeof aValue === "number" && typeof bValue === "number") {
        comparison = aValue - bValue;
      } else if (aValue instanceof Date && bValue instanceof Date) {
        comparison = aValue.getTime() - bValue.getTime();
      }

      if (comparison !== 0) {
        return order === "asc" ? comparison : -comparison;
      }
    }

    return a.index - b.index;
  });

  return arrayWithIndex.map(({ item }) => item);
}
