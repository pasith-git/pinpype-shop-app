export function getNestedValue(obj: any, path: string) {
  const keys = path.split(".");
  return keys.reduce((acc, key) => acc && acc[key], obj) || [];
}

type Falsy = false | 0 | "" | null | undefined | typeof NaN;

export function removeObjectKeysWithFalsyValues<T extends object>(obj: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, value]) => Boolean(value)),
  ) as Partial<T>;
}
