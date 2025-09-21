export type Field = {
  label?: string;
  iconClass?: string;
  errorMessage?: string;
  inputFieldAttributes?: Record<string, any>;
  inputAttributes?: Record<string, any>;
};

export type DynamicFieldType =
  | "string"
  | "number"
  | "date"
  | "selector"
  | "textarea"
  | "password"
  | "checkbox"
  | "image"
  | "sort"
  | "radio"
  | "file2"
  | "editor"
  | "edit-order"
  | "pick-wallet"
  | "file";

export interface DynamicField {
  id?: string;
  index?: number;
  rule?: any;
  name: string;
  disableLabel?: boolean;
  label: string;
  fileLabel?: string;
  type: DynamicFieldType;
  suffixIcon?: string;
  defaultValue?: any;
  isNull?: boolean;
  canBeNull?: boolean;
  value: any;
  options?: any[];
  required?: boolean;
  disabled?: boolean | string;
  disableErrorMessage?: boolean;
  errorMessage?: string;
  fieldControllerAttributes?: Record<string, any>;
  inputAttributes?: Record<string, any>;
  inputWrapperAttributes?: Record<string, any>;
  fieldWrapperAttributes?: Record<string, any>;
  additionValue?: any;
  invisible?: boolean;
}
