import React from "react";
import { Spinner } from "@/components/auth/Spinner";

interface ButtonProps {
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  text?: string; // New prop for button text
  disabled?: boolean;
  isLoading?: boolean;
  loadingText?: string; // Optional customizable loading text
}

export function Button({
  onClick,
  type = "button",
  text,
  disabled = false,
  isLoading = false,
  loadingText, // Default loading text
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || isLoading}
      className={`w-full px-4 py-2 mt-4 flex items-center justify-center tracking-wide ${
        disabled || isLoading
          ? "bg-gray-400 cursor-not-allowed animate-pulse"
          : "bg-accent-green text-primary-500 border border-primary-500 border-opacity-40"
      } rounded-lg`}
    >
      {isLoading ? (
        <div className="flex items-center space-x-2">
          <Spinner /> {/* Display the spinner */}
          <span>{loadingText}</span> {/* Optional loading text */}
        </div>
      ) : (
        text
      )}
    </button>
  );
}
