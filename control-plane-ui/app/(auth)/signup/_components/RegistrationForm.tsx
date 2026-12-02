"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { TextInput } from "@/components/auth/TextInput";
import { Button } from "@/components/auth/Button";
import { useSignupContext } from "@/app/(auth)/signup/context";

export default function RegistrationForm() {
  const router = useRouter();
  const { setStep, setEmail, setPassword } = useSignupContext();

  // Local state for form fields
  const [email, setEmailState] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [password, setPasswordState] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleRegister = async () => {
    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, firstName, lastName, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        switch (data.error) {
          case "User already exists":
          case "UsernameExistsException":
            throw new Error("An account with this email already exists. Try logging in instead.");
          case "InvalidPasswordException":
            throw new Error("Password does not meet security requirements. Try using a mix of uppercase, lowercase, numbers, and special characters.");
          case "TooManyRequestsException":
            throw new Error("Too many attempts. Please wait a moment and try again.");
          case "InvalidParameterException":
            throw new Error("Invalid input. Please check your details and try again.");
          case "NotAuthorizedException":
            throw new Error("Signup is currently not allowed.");
          default:
            throw new Error(data.error || "An unexpected error occurred.");
        }
      }

      // Update context and proceed to verification step
      setEmail(email);
      setPassword(password);
      setStep("verify");
    } catch (error: any) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleRegister();
  };

  return (
    <form onSubmit={handleSubmit}>
      <TextInput
        id="email"
        label="Email"
        type="email"
        value={email}
        onChange={(e) => setEmailState(e.target.value)}
        required
      />
      <TextInput
        id="firstName"
        label="First Name"
        type="text"
        value={firstName}
        onChange={(e) => setFirstName(e.target.value)}
        required
      />
      <TextInput
        id="lastName"
        label="Last Name"
        type="text"
        value={lastName}
        onChange={(e) => setLastName(e.target.value)}
        required
      />
      <TextInput
        id="password"
        label="Password"
        type="password"
        value={password}
        onChange={(e) => setPasswordState(e.target.value)}
        required
        className="mb-4"
      />
      {message && <p className="text-sm text-red-600 mt-2">{message}</p>}
      <Button
        type="submit"
        isLoading={loading}
        disabled={loading}
        text="Sign Up"
      />
      <p className="text-sm text-center mt-4">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => router.push("/signin")}
          className="text-green-900 hover:underline"
        >
          Sign in
        </button>
      </p>
    </form>
  );
}