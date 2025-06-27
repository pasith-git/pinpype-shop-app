export function useLocalStorageWatcher(key: string, callback: (newVal: string | null) => void) {
  if (import.meta.client) {
    const originalSetItem = localStorage.setItem;
    localStorage.setItem = function (k, val) {
      if (k === key) {
        callback(val);
      }
      originalSetItem.apply(this, arguments as any);
    };
  }
}
