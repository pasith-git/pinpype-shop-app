<script setup>
import { ref, onMounted, onBeforeUnmount, nextTick } from "vue";

const [currentValue, currentValueModifiers] = defineModel({
  default: "0",
  set(v) {
    if (currentValueModifiers.toString) {
      return v.toString();
    }
    return v;
  },
});
const buttons = [
  "C",
  "←",
  "%",
  "/",
  "7",
  "8",
  "9",
  "*",
  "4",
  "5",
  "6",
  "-",
  "1",
  "2",
  "3",
  "+",
  "0",
  ".",
  "=",
  "focus",
];

let isKeyboardEnabled = ref(false); // Track if keyboard input is enabled
let focusButtonRef = ref(null); // Reference to the focus button
const errorMessage = ref(null);

const evaluateExpression = (expression) => {
  try {
    const sanitizedExpression = expression
      .replace(/(^|[-+*/%])0+(\d)/g, "$1$2") // Handles cases like 01 or 001
      .replace(/×/g, "*")
      .replace(/÷/g, "/")
      .replace(/%/g, "/100"); // Handle percentage

    let result = Function(`"use strict"; return (${sanitizedExpression})`)();
    result = result.toString();

    errorMessage.value = null;

    return result;
  } catch {
    errorMessage.value = "Malform expression";
    return 0;
  }
};

const handleClick = (button) => {
  if (button === "C") {
    currentValue.value = "0";
  } else if (button === "←") {
    currentValue.value = currentValue.value?.slice(0, -1) || "0";
  } else if (button === "=") {
    // Prevent evaluation if the last character is not a number
    if (!/\d$/.test(currentValue.value)) {
      return; // Do nothing if the last character is not a number
    }
    currentValue.value = evaluateExpression(currentValue.value);
    nextTick(() => {
      if (focusButtonRef.value) {
        focusButtonRef.value.focus(); // Focus the "=" button again to keep the keyboard enabled
      }
    });
  } else if (button === "focus") {
    // Toggle the focus button behavior
    if (isKeyboardEnabled.value) {
      isKeyboardEnabled.value = false;
      document.activeElement.blur(); // Blur any active element
    } else {
      isKeyboardEnabled.value = true;
      nextTick(() => {
        if (focusButtonRef.value) focusButtonRef.value.focus(); // Focus the "=" button
      });
    }
  } else {
    // Prevent consecutive operators
    const operators = ["+", "-", "*", "/", "%"];
    if (operators.includes(button) && operators.includes(currentValue.value.slice(-1))) {
      return; // Do nothing if the last character is already an operator
    }

    // Prevent operation if the last character is not a number
    if (operators.includes(button) && !/\d$/.test(currentValue.value)) {
      return;
    }

    // Handle "0" case
    if (currentValue.value === "0" && button !== ".") {
      currentValue.value = button;
    } else {
      currentValue.value += button;
    }
  }
};

const buttonClass = (button) => {
  if (!isNaN(button) && button !== "") {
    return "py-1.5 bg-[#484848] text-white hover:bg-gray-800 text-md rounded";
  } else if (["C", "←", "%", "/", "*", "-", "+", "="].includes(button)) {
    return "py-1.5 bg-blue-500 text-white hover:bg-blue-600 text-md rounded";
  } else {
    return "py-1.5 bg-gray-300 text-black hover:bg-gray-400 text-md rounded";
  }
};

// Handle keyboard events only when the "focus" button is active
const handleKeyboardInput = (event) => {
  if (!isKeyboardEnabled.value) return; // Skip if keyboard input is disabled

  const key = event.key;

  // Map the key to a calculator button
  const keyMap = {
    Enter: "=",
    Backspace: "←",
    c: "C",
    C: "C",
    "/": "/",
    "*": "*",
    "-": "-",
    "+": "+",
    "=": "=",
    ".": ".",
    "%": "%",
    0: "0",
    1: "1",
    2: "2",
    3: "3",
    4: "4",
    5: "5",
    6: "6",
    7: "7",
    8: "8",
    9: "9",
  };

  // Check for Ctrl + Backspace (clear all when Ctrl + Backspace is pressed)
  if (event.ctrlKey && key === "Backspace") {
    currentValue.value = "0";
    return;
  }

  // If Enter is pressed, evaluate the expression but don't remove focus
  if (key === "Enter") {
    handleClick("=");
    event.preventDefault(); // Prevent the default action for Enter (form submission)
  }

  if (keyMap[key]) {
    handleClick(keyMap[key]);
  }
};

onMounted(() => {
  // Add keyboard event listener when the component is mounted
  window.addEventListener("keydown", handleKeyboardInput);

  // Focus the focus button initially
  nextTick(() => {
    if (focusButtonRef.value) {
      focusButtonRef.value.focus();
    }
  });
});

onBeforeUnmount(() => {
  // Remove the keyboard event listener when the component is unmounted
  window.removeEventListener("keydown", handleKeyboardInput);
});
</script>

<template>
  <div
    class="flex items-center justify-center bg-gray-100 border-2 border-solid py-2"
    :class="{ 'border-green-400': isKeyboardEnabled, 'border-white': !isKeyboardEnabled }"
  >
    <div class="w-full max-w-sm">
      <div class="text-right text-[2rem] font-bold p-3 relative">
        {{ currentValue }}
        <div
          class="malform text-red-500 text-xs text-right absolute right-0 bottom-0"
          v-if="errorMessage"
        >
          {{ errorMessage }}
        </div>
      </div>

      <div class="grid grid-cols-4 gap-2">
        <button
          v-for="button in buttons"
          :key="button"
          :class="buttonClass(button)"
          @click="handleClick(button)"
          :ref="button === 'focus' ? 'focusButton' : null"
        >
          {{ button === "focus" ? (isKeyboardEnabled ? "out" : "focus") : button }}
        </button>
      </div>
    </div>
  </div>
</template>
