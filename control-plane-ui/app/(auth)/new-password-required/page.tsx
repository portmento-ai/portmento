"use client";

import React, {useEffect, useState} from "react";
import {StyledPasswordChecklist} from "@/components/auth/StyledPasswordChecklist";

export default function PasswordChange() {
  const [password, setPassword] = useState("");
  const [isValid, setIsValid] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<string | null>(null);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    // Extract session and email from URL query parameters
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      setSession(params.get("session"));
      setEmail(params.get("email"));
    }
  }, []);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!isValid) {
      setMessage("Password does not meet the requirements.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const response = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session, email, newPassword: password }),
      });

      if (!response.ok) {
        const error = await response.json();
        setMessage(`Error: ${error.error || "An unexpected error occurred"}`);
      } else {
        setMessage("Password reset successfully! Redirecting...");
        // Redirect user to the sign-in page after 2 seconds
        setTimeout(() => {
          window.location.href = "/signin";
        }, 2000);
      }
    } catch (err) {
      setMessage("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
      <div>
        <h1 className="text-xl font-bold text-gray-800 mb-6">New Password Required</h1>
        <p className="text-sm text-gray-600 mb-4">
          Please enter a new password to continue.
        </p>
        <form onSubmit={handlePasswordChange}>
          <div className="mb-4">
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
              New Password
            </label>
            <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring focus:border-blue-300"
                required
            />
          </div>
          <StyledPasswordChecklist value={password} onChange={(isValid) => setIsValid(isValid)}/>
          <button
              type="submit"
              className={`w-full px-4 py-2 mt-4 ${
                  isValid && !loading
                      ? "bg-blue-600 hover:bg-blue-700"
                      : "bg-gray-400 cursor-not-allowed"
              } text-white rounded-lg`}
              disabled={!isValid || loading}
          >
            {loading ? "Submitting..." : "Submit"}
          </button>
        </form>
        {message && (
            <p
                className={`mt-4 text-sm ${
                    message.startsWith("Error") ? "text-red-600" : "text-green-600"
                }`}
            >
              {message}
            </p>
        )}
      </div>
  );
}