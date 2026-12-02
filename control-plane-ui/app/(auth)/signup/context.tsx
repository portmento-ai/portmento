"use client";

import React, { createContext, useContext, useState } from "react";

interface SignupContextType {
  step: "signup" | "verify";
  email: string;
  password: string;
  setStep: (step: "signup" | "verify") => void;
  setEmail: (email: string) => void;
  setPassword: (password: string) => void;
}

const SignupContext = createContext<SignupContextType | undefined>(undefined);

export const SignupProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [step, setStep] = useState<"signup" | "verify">("signup");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  return (
    <SignupContext.Provider value={{ step, email, password, setStep, setEmail, setPassword }}>
      {children}
    </SignupContext.Provider>
  );
};

export const useSignupContext = (): SignupContextType => {
  const context = useContext(SignupContext);
  if (!context) {
    throw new Error("useSignupContext must be used within a SignupProvider");
  }
  return context;
};