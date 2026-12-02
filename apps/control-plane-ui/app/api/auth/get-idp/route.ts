import { NextResponse } from "next/server";
import { getIdentityProvider } from "@/lib/auth/cognito/get-idp";

export async function POST(req: Request) {
  const { email } = await req.json();

  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  try {
    const data = await getIdentityProvider(email);
    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }
}
