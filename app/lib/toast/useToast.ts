// useToast.ts
import { getCurrentInstance } from "vue";

export function useToast() {
  const instance = getCurrentInstance();

  if (!instance) {
    throw new Error("useToast must be used within a setup function.");
  }

  const addToast = (message: string, type: "success" | "error") => {
    if (instance.appContext.config.globalProperties.$addToast) {
      instance.appContext.config.globalProperties.$addToast(message, type);
    } else {
      console.warn("Toast plugin not installed.");
    }
  };

  return {
    addToast,
  };
}
