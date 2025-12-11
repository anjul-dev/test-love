import React, { KeyboardEvent } from "react";
import { useFormContext, useFormState } from "react-hook-form";
import { cn } from "@/shared/lib/helperFunctions";

interface InputFieldProps {
  name: string;
  type?: React.HTMLInputTypeAttribute;
  placeholder?: string;
  maxLength?: number;
  minLength?: number;
  disabled?: boolean;
  readOnly?: boolean;
  pattern?: string;
  onChange?: (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onBlur?: (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  onFocus?: (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => void;
  fieldCss?: string;
}

/**
 * Renders an input or textarea HTML element for forms with various input configurations.
 * @example
 * handleEvent({
 *   name: "username",
 *   type: "text",
 *   placeholder: "Enter username",
 *   maxLength: 15
 * })
 * <input id="username" placeholder="Enter username" ... />
 * @param {Object} params - The input parameters.
 * @param {string} params.name - The name attribute used to register the input.
 * @param {string} [params.type="text"] - Specifies the type of input element.
 * @param {string} [params.placeholder] - Placeholder text to display in the input.
 * @param {number} [params.maxLength] - Maximum number of characters allowed in the input.
 * @param {number} [params.minLength] - Minimum number of characters required in the input.
 * @param {boolean} [params.disabled] - Disables the input if true.
 * @param {boolean} [params.readOnly] - Makes the input read-only if true.
 * @param {string} [params.pattern] - Pattern the input value must match for validation.
 * @param {function} [params.onChange] - Callback function triggered on input change.
 * @param {function} [params.onBlur] - Callback function triggered on input blur.
 * @param {function} [params.onFocus] - Callback function triggered on input focus.
 * @param {string} [params.fieldCss] - Additional CSS classes for styling the input element.
 * @returns {JSX.Element} A JSX element representing the input or textarea.
 * @description
 *   - Uses the `useFormContext` to handle form input registration and validation.
 *   - Restricts user input for date type to prevent manual typing.
 *   - Ensures trimmed values on blur to remove leading/trailing whitespace.
 *   - Dynamically applies error styling when validation errors are present.
 */
const InputField: React.FC<InputFieldProps> = ({
  name,
  type = "text",
  placeholder,
  maxLength,
  minLength,
  disabled,
  readOnly,
  pattern,
  onChange,
  onBlur,
  onFocus,
  fieldCss,
}) => {
  const { register, control } = useFormContext();
  const Tag = type === "textarea" ? "textarea" : "input";
  const { errors } = useFormState({ control, name });
  const errorMessage = errors?.[name]?.message as string | undefined;

  const handleEvent = (
    event: KeyboardEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    if (type === "date") event.preventDefault();
  };

  return (
    <Tag
      id={name}
      placeholder={placeholder}
      {...(type === "password" ? { type } : {})}
      maxLength={maxLength}
      minLength={minLength}
      disabled={disabled}
      readOnly={readOnly}
      pattern={pattern}
      {...register(name)}
      onKeyDown={handleEvent}
      autoComplete="off"
      onChange={(e) => {
        register(name).onChange(e);
        if (onChange) onChange(e);
      }}
      onBlur={(e) => {
        e.target.value = e.target.value.trim();
        register(name).onChange(e);
        if (onBlur) onBlur(e);
      }}
      onFocus={onFocus}
      className={cn(
        "flex h-12 w-full rounded-md border border-input px-3 py-2 text-base file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:ring-0 focus-visible:ring-transparent focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 disabled:bg-gray-200 md:text-sm pr-10",
        type === "number" &&
          "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
        type === "textarea" && "flex min-h-[120px] text-sm",
        fieldCss,
        errorMessage && "focus-visible:ring-ring border-red-500",
      )}
    />
  );
};

export default InputField;
