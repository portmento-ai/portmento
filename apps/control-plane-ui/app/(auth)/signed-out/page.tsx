'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';
import {Button} from "@/components/auth/Button";

export default function SignedOutPage() {
  return (
      <div>
        <h1 className="text-2xl font-bold text-gray-800 mb-4">You have signed out successfully</h1>
        <p className="text-gray-600 mb-6">If you'd like to continue, you can sign back in.</p>
        <Button
          onClick={() => signIn()}
          text="Sign Back In"
        >
        </Button>
        <p className="mt-4 text-gray-500">
          Or return to the <Link href="/src/admin/public" className="text-stone-900 hover:underline">homepage</Link>.
        </p>
      </div>
  );
}