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

