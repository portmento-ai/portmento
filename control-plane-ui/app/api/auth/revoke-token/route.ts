import { NextResponse } from "next/server";
import { revokeCognitoToken } from "@/lib/auth/cognito/revoke-token";

export async function POST(req: Request) {
  try {
    const { refreshToken } = await req.json();
    const result = await revokeCognitoToken(refreshToken);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
