"use client";

import {useEffect, useState} from "react";
import {useSession} from "next-auth/react";
import {handleEmailPasswordLogin} from "@/lib/auth/authUtils";
import {TextInput} from "@/components/auth/TextInput";
import {Button} from "@/components/auth/Button";
import {LineDivider} from "@/components/auth/LineDivider";

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { data: session, status } = useSession();

  useEffect(() => {
    if (status === "authenticated") {
      setIsLoading(true);

      // Extract query params
      const currentParams = new URLSearchParams(window.location.search);
      const inviteCode = currentParams.get("invite_code");

      // If invite_code is present or tenant_id is missing, redirect to onboarding
      if (inviteCode) {
        window.location.href = `/onboarding?${currentParams.toString()}`;
      } else {
        window.location.href = `/?${currentParams.toString()}`;
      }
    }
  }, [status, session]);

  const onEmailPasswordLoginClick = async () => {
    setIsLoading(true);
    try {
      await handleEmailPasswordLogin(email, password, setError);
    } finally {
      setIsLoading(false);
    }
  };

  const onSignUpClick = () => {
    const currentParams = new URLSearchParams(window.location.search);
    window.location.href = `/signup?${currentParams.toString()}`;
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter") {
      onEmailPasswordLoginClick();
    }
  };

  return (
    <div onKeyDown={handleKeyDown}>
      <h1 className="text-xl font-bold text-gray-800 mb-6">Sign In</h1>
      <TextInput
          id="email"
          type="email"
          label="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          className="mb-4"
          autoFocus={true}
      />
      <TextInput
          id="password"
          type="password"
          label="Enter your password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          className="mb-4"
      />
      <div>
        <Button
            onClick={onEmailPasswordLoginClick}
            disabled={isLoading || status === "authenticated"}
            text={"Sign In"}
        />
        <label className="text-sm font-medium text-primary-500 block mt-2">
          <a href="/forgot-password">Forgot password?</a>
        </label>
      </div>
      <LineDivider/>
      <div>
        <Button
            onClick={onSignUpClick}
            disabled={isLoading || status === "authenticated"}
            text={"Sign Up"}
        />
      </div>
      {error && <p className="text-red-600 mt-4">{error}</p>}
    </div>
  );
}