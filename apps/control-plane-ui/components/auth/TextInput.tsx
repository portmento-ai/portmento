import React from "react";

interface TextInputProps {
  id: string;
  label?: string;
  type: string;
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void; // Optional onFocus event
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void; // Optional onBlur event
  className?: string; // Additional styling
  required?: boolean; // Required field
  placeholder?: string; // Placeholder text for the input
  autoFocus?: boolean;
}

export function TextInput({
  id,
  label,
  type = "text",
  value,
  onChange = () => {}, // Default empty onChange handler
  onFocus = () => {}, // Default empty onFocus handler
  onBlur = () => {}, // Default empty onBlur handler
  className = "",
  required = false,
  placeholder = "", // Default empty placeholder
  autoFocus = false,
}: TextInputProps) {
  return (
    <div className={`mb-4 ${className}`}>
      <label
        htmlFor={id}
        className="block text-sm font-medium text-gray-700 mb-2"
      >
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={onChange}
        onFocus={onFocus} // Pass onFocus handler
        onBlur={onBlur} // Pass onBlur handler
        placeholder={placeholder} // Add placeholder attribute
        className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring focus:border-blue-300"
        required={required}
        autoFocus={autoFocus}
      />
    </div>
  );
}
