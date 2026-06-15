import type { ComponentType } from "react";
import type { FieldType } from "~/types/form.types";
import type { FieldProps } from "./types";
import { TextField, TextareaField, EmailField, PhoneField, DateField } from "./InputFields";
import { DropdownField, CheckboxField } from "./SelectFields";

export type { FieldProps };
export { FieldWrapper } from "./FieldWrapper";
export { TextField, TextareaField, EmailField, PhoneField, DateField } from "./InputFields";
export { DropdownField, CheckboxField } from "./SelectFields";

export const FieldComponents: Record<FieldType, ComponentType<FieldProps>> = {
  text: TextField,
  textarea: TextareaField,
  email: EmailField,
  phone: PhoneField,
  date: DateField,
  dropdown: DropdownField,
  checkbox: CheckboxField,
};
