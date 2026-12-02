"use client";

import { SessionProvider } from "next-auth/react";


export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SessionProvider>
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 via-primary-1000 to-rose-50">
        <div className="max-w-md w-full pb-8">
          <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-6 sm:p-8">
            {children}
          </div>
        </div>
      </div>
    </SessionProvider>
  );
}
