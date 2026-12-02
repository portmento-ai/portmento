"use client";

import React, { useState } from "react";
import { TextInput } from "@/components/auth/TextInput";
import { Button } from "@/components/auth/Button";
import { StyledVerificationInput } from "@/components/auth/StyledVerificationInput";
import { useRouter } from "next/navigation";

export default function Page() {
  const [email, setEmail] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "verify">("request");
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter(); // Next.js router for navigation

  const handleRequestCode = async () => {
    setIsLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/forgot-password-initiate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });

      if (!response.ok) {
        throw new Error("Failed to send verification code. Please try again.");
      }

      setMessage("Verification code sent to your email.");
      setStep("verify");
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setIsLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          code: verificationCode,
          newPassword,
        }),
      });

      if (!response.ok) {
        console.error("Error in reset password", await response.json());
        throw new Error("Failed to reset password. Please try again.");
      }

      setMessage("Password reset successfully!");
      setTimeout(() => {
        router.push("/auth/signin"); // Redirect to login page
      }, 2000); // Delay to show the success message
    } catch (err: any) {
      setMessage(`Error: ${err.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h1 className="text-xl font-bold text-primary-500 mb-6">
        {step === "request" ? "Forgot Password" : "Reset Password"}
      </h1>
      {message && <p className="text-sm text-red-600 mb-4">{message}</p>}

      {step === "request" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleRequestCode();
          }}
        >
          <TextInput
            id="email"
            label="Email"
            type="email"
            className="text-primary-500"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Button type="submit" isLoading={isLoading} text="Request Code" />
        </form>
      )}

      {step === "verify" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleResetPassword();
          }}
        >
          <StyledVerificationInput
            value={verificationCode}
            onChange={setVerificationCode}
          />
          <TextInput
            id="newPassword"
            label="New Password"
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
          <Button type="submit" isLoading={isLoading} text="Reset Password" />
        </form>
      )}
    </div>
  );
}
