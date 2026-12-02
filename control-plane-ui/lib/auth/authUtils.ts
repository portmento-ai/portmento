import {signIn} from "next-auth/react";

export const handleLogin = async (
  email: string,
  setUseEmailPassword: (value: boolean) => void,
  setError: (value: string) => void
) => {
  try {
    const response = await fetch("/api/auth/get-idp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    if (response.ok) {
      const { redirectUrl } = await response.json();
      window.location.href = redirectUrl;
    } else {
      if (response.status === 404) {
        setUseEmailPassword(true);
      } else {
        const {error} = await response.json();
        setUseEmailPassword(true);
        setError(error || "An error occurred.");
      }
    }
  } catch (err) {
    setError("Failed to log in. Please try again.");
    setUseEmailPassword(true);
  }
};

export const handleEmailPasswordLogin = async (
  email: string,
  password: string,
  setError: (value: string) => void
) => {
  try {
    const result = await signIn("cognito-email-password", {
      email,
      password,
      redirect: false,
    });

    if (!result?.ok) {
      const errorDetails = JSON.parse(result?.error || "{}");
      if (errorDetails.challengeName === "NEW_PASSWORD_REQUIRED") {
        window.location.href = `/auth/new-password-required?session=${errorDetails.session}&email=${email}`;
      } else {
        setError(errorDetails.error || "An unexpected error occurred");
      }
    } else {
      window.location.href = "/home";
    }
  } catch (err) {
    setError("An unexpected error occurred. Please try again.");
  }
};