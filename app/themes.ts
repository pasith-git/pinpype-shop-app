import { definePreset } from "@primevue/themes";
import Aura from "@primevue/themes/aura";

const DefaultPreset = definePreset(Aura, {
  components: {
    inputtext: {
      colorScheme: {
        light: {
          root: {
            border: {
              radius: "4px",
            },
            hover: {
              border: {
                color: "var(--default-blue)",
              },
            },
            focus: {
              border: {
                color: "var(--default-blue)",
              },
            },
            invalid: {
              border: {
                color: "var(--default-failed)",
              },
            },
          },
        },
      },
    },
    textarea: {
      colorScheme: {
        light: {
          root: {
            border: {
              radius: "4px",
            },
            hover: {
              border: {
                color: "var(--default-blue)",
              },
            },
            focus: {
              border: {
                color: "var(--default-blue)",
              },
            },
            invalid: {
              border: {
                color: "var(--default-failed)",
              },
            },
          },
        },
      },
    },
    checkbox: {
      colorScheme: {
        light: {
          root: {
            checked: {
              background: "var(--default-blue)",
              hover: {
                background: "var(--default-blue)",
                border: {
                  color: "var(--default-blue)",
                },
              },
              border: {
                color: "var(--default-blue)",
              },
            },
          },
        },
      },
    },
  },
});

export const floatingVueTheme = {
  themes: {
    customized: {
      $extend: "tooltip",
      triggers: ["hover", "focus"],
      popperTriggers: ["hover", "focus"],
    },
    "customized-left-side-bar": {
      $extend: "customized",
    },
    "customized-set-null": {
      $extend: "customized",
    },
  },
};

export default {
  preset: DefaultPreset,
};
