// uno.config.ts
import { defineConfig, presetAttributify, presetUno, type Preset } from "unocss";
import presetIcons from "@unocss/preset-icons";

export default defineConfig({
  presets: [
    presetIcons({
      extraProperties: {
        display: "inline-block",
        width: "1em",
        height: "1em",
      },
    }) as Preset<object>,
    presetAttributify({
      /* preset options */
    }),
    presetUno(),
    // ...custom presets
  ],
  theme: {
    breakpoints: {
      xs: "500px",
      sm: "720px",
      md: "900px",
      lg: "1200px",
      xl: "1440px",
      "2xl": "1680px",
    },
  },
  rules: [
    [
      "inner-border-red",
      {
        "box-shadow": "0px 0px 0px 2px #ff4848 inset;",
      },
    ],
    [
      "st-shadow",
      {
        "box-shadow":
          "rgba(50, 50, 93, 0.25) 0px 2px 5px -1px, rgba(0, 0, 0, 0.3) 0px 1px 3px -1px",
      },
    ],
    [
      "md-shadow",
      {
        "box-shadow":
          "rgba(0, 0, 0, 0.25) 0px 0.0625em 0.0625em, rgba(0, 0, 0, 0.25) 0px 0.125em 0.5em, rgba(255, 255, 255, 0.1) 0px 0px 0px 1px inset",
      },
    ],
    [
      "headless-ui-shadow",
      {
        "box-shadow":
          "0 20px 25px -5px rgba(0,0,0,.1),0 8px 10px -6px rgba(0,0,0,.10px 20px 25px -5px rgb(0 0 0 / 13%), 0px 8px 10px -6px rgb(0 0 0 / 27%))",
      },
    ],
    [
      "amazon-shadow",
      {
        "box-shadow": "0 1px 3px 0 rgba(0,0,0,.3),0 0 0 1px rgba(0,0,0,.04)",
      },
    ],
    [
      "trello-shadow",
      {
        "box-shadow": "rgba(9, 30, 66, 0.25) 0px 1px 1px, rgba(9, 30, 66, 0.13) 0px 0px 1px 1px;",
      },
    ],
    [
      "stripe-shadow",
      {
        "box-shadow":
          "rgba(50, 50, 93, 0.25) 0px 2px 5px -1px, rgba(0, 0, 0, 0.3) 0px 1px 3px -1px",
      },
    ],
    [
      "material-shadow",
      {
        "box-shadow": "rgba(0, 0, 0, 0.16) 0px 3px 6px, rgba(0, 0, 0, 0.23) 0px 3px 6px",
      },
    ],
  ],
  shortcuts: [],
});
