"use client";

import React, { useState, useEffect } from "react";
import VerificationInput from "react-verification-input";
import { Button } from "@/components/auth/Button";
import { useSignupContext } from "@/app/(auth)/signup/context"; // Import your context
import { signIn } from "next-auth/react"; // Import signIn for automatic login
import { LineDivider} from "@/components/auth/LineDivider";
import {IoArrowBackCircleOutline} from "react-icons/io5";

export default function VerificationForm() {
  const { email, password, setStep } = useSignupContext(); // Get email, password, and setStep from context
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown > 0) {
      const interval = setInterval(() => setResendCooldown(c => c - 1), 1000);
      return () => clearInterval(interval);
    }
  }, [resendCooldown]);

  const handleResend = async () => {
    try {
      await fetch("/api/auth/resend-confirmation-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      setResendCooldown(15);
    } catch (error) {
      console.error("Failed to resend code", error);
    }
  };

  const handleVerify = async () => {
    setIsLoading(true);
    setMessage("");

    try {
      // Confirm user in Cognito
      const response = await fetch("/api/auth/confirm-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code }), // Include email and code
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Verification failed.");
      }

      // After successful verification (or if already confirmed), sign in the user
      const signInResponse = await signIn("cognito-email-password", {
        redirect: false,
        email,
        password,
      });

      if (signInResponse?.error) {
        throw new Error(signInResponse.error || "Failed to sign in after verification.");
      }

      // Redirect to home page after successful sign-in
      window.location.href = "/onboarding";
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-md font-sans text-gray-800 mb-6">
        A verification code has been sent to {email}.
      </h1>
      {message && <p className="text-sm text-red-600 mb-4">{message}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleVerify();
        }}
      >
        <div className="mb-4">
          <label htmlFor="verificationCode" className="block text-sm font-medium text-gray-700 mb-2">
            Verification Code
          </label>
          <VerificationInput
            value={code}
            onChange={(value) => setCode(value)}
            length={6} // Length of the verification code
            validChars="0-9" // Allow only numbers
            classNames={{
              character:
                "border border-gray-300 rounded-lg text-center text-lg w-10 h-12 leading-[3rem] focus:outline-none focus:ring-2 focus:ring-blue-500",
              container: "flex justify-between gap-2",
            }}
          />
        </div>
        <Button type="submit" isLoading={isLoading} text="Verify" loadingText="Verifying..." />
        <div className="mt-4 text-sm text-center">
          <span>Didn&#39;t receive a code? </span>
          <button
            type="button"
            onClick={handleResend}
            disabled={resendCooldown > 0}
            className="text-green-900 hover:underline disabled:text-gray-400"
          >
            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend"}
          </button>
          <LineDivider />
          <p className="text-sm text-center mt-4">
            <span className="inline-flex items-center gap-1 justify-center">
              <IoArrowBackCircleOutline />
              <button
                type="button"
                onClick={() => setStep("signup")}
                className="text-green-900 hover:underline"
              >
                Start again
              </button>
            </span>
          </p>
        </div>
      </form>
    </div>
  );
}