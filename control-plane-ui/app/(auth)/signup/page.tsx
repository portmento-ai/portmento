"use client";

import React from "react";
import RegistrationForm from "@/app/(auth)/signup/_components/RegistrationForm";
import VerificationForm from "@/app/(auth)/signup/_components/VerificationForm";
import { useSignupContext } from "@/app/(auth)/signup/context";
import { useRouter } from "next/navigation";

export default function RegisterAndVerify() {
  const { step, setStep, email } = useSignupContext();

  return (
      <div >
        <h1 className="text-xl font-bold text-gray-800 mb-6">
          {step === "verify" ? "Verify Your Email" : "Create Account"}
        </h1>

        {step === "signup" ? (
          <RegistrationForm />
        ) : (
          <VerificationForm/>
        )}
      </div>
  );
}