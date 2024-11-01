// toastPlugin.ts
import { createApp, type App } from "vue";
import { Icon } from "@iconify/vue";

interface ToastPlugin {
  install(app: App): void;
}

const ToastPlugin: ToastPlugin = {
  install(app) {
    // Track if the toast container exists
    let toastContainer: HTMLDivElement | null = null;

    app.config.globalProperties.$addToast = (message: string, type: "success" | "error") => {
      // Create the toast container if it doesn't exist
      if (!toastContainer) {
        toastContainer = document.createElement("div");
        toastContainer.className = "toast-container";
        document.body.appendChild(toastContainer);
      }

      const toast = document.createElement("div");
      toast.className = `toast toast-${type}`;

      const iconToast = h(Icon, {
        class: "mr-2",
        icon: type === "success" ? "fa6-solid:circle-check" : "fa6-solid:circle-xmark",
        style: {
          color: type === "success" ? "#28a745" : "#dc3545",
          width: "24px",
          height: "24px",
          minWidth: "24px",
          minHeight: "24px",
        },
      });

      const titleToast = h("span", {
        class: "toast-message",
        innerHTML: message,
      });

      const toastContent = h("div", { class: "toast-content flex" }, [iconToast, titleToast]);

      createApp({ render: () => toastContent }).mount(toast);

      // Initially set the toast to be off-screen
      toast.classList.add("toast-offscreen");
      toastContainer.appendChild(toast);

      // Trigger slide-in animation
      requestAnimationFrame(() => {
        setTimeout(() => {
          toast.classList.remove("toast-offscreen");
          toast.classList.add("slide-in");
        }, 0);
      });

      // Auto-remove the toast after a specified duration
      setTimeout(() => {
        toast.classList.remove("slide-in");
        toast.classList.add("slide-out");

        setTimeout(() => {
          // Remove the toast from the container
          if (toastContainer) {
            toastContainer.removeChild(toast);
            // Clean up the toastContainer if it's empty
            if (toastContainer.childElementCount === 0) {
              document.body.removeChild(toastContainer);
              toastContainer = null; // Reset the container reference
            }
          }
        }, 300); // Duration to wait before removing the toast
      }, 3000); // Duration the toast is displayed
    };
  },
};

export default ToastPlugin;
