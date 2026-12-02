"use client";

import React from "react";
import VerificationInput from "react-verification-input";

interface StyledVerificationInputProps {
  value: string;
  onChange: (value: string) => void;
  length?: number;
}

export function StyledVerificationInput({
  value,
  onChange,
  length = 6,
}: StyledVerificationInputProps) {
  return (
    <VerificationInput
      value={value}
      onChange={onChange}
      length={length}
      classNames={{
        character: "w-10 h-10 border border-gray-300 rounded-lg text-center text-lg focus:outline-none focus:ring focus:border-blue-300",
        container: "flex justify-between gap-2",
      }}
    />
  );
}