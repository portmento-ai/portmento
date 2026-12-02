// app/(auth)/signup/layout.tsx

import { SignupProvider } from "@/app/(auth)/signup/context";

export default function SignupLayout({ children }: { children: React.ReactNode }) {
  return <SignupProvider>{children}</SignupProvider>;
}