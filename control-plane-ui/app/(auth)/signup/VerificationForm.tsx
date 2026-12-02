"use client";

import React, { useState } from "react";
import { TextInput } from "@/components/auth/TextInput";
import { Button } from "@/components/auth/Button";
import { useSignupContext } from "@/app/(auth)/signup/context"; // To fetch email from context
import { useRouter } from "next/navigation";

export default function VerificationForm() {
  const [verificationCode, setVerificationCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const { email } = useSignupContext(); // Assuming email is stored in context
  const router = useRouter();

  const handleVerify = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/confirm-user", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, code: verificationCode }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Verification failed.");
      }

      setMessage("Email verified successfully!");

      // Redirect to dashboard or next step
      router.push("/home");
    } catch (error: any) {
      setMessage(error.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleVerify();
  };

  return (
    <form onSubmit={handleSubmit}>
      <TextInput
        id="verificationCode"
        label="Verification Code"
        type="text"
        value={verificationCode}
        onChange={(e) => setVerificationCode(e.target.value)}
        required
      />
      {message && <p className={`text-sm mt-2 ${message.includes("successfully") ? "text-green-600" : "text-red-600"}`}>
        {message}
      </p>}
      <Button
        type="submit"
        isLoading={loading}
        disabled={loading || !verificationCode.trim()}
        text="Verify Email"
      />
    </form>
  );
}