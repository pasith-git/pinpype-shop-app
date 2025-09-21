export type WithReadable<T> = {
  [K in keyof T]: T[K];
} & {
  [K in keyof T as `readable_${Extract<K, string>}`]?: string;
};
