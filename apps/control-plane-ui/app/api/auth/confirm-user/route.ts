import { NextResponse } from "next/server";
import { CognitoIdentityProviderClient, ConfirmSignUpCommand } from "@aws-sdk/client-cognito-identity-provider";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION_AUTH });

export async function POST(req: Request) {
  const { email, code } = await req.json();

  if (!email || !code) {
    return NextResponse.json(
      { error: "Email and verification code are required" },
      { status: 400 }
    );
  }

  try {
    const command = new ConfirmSignUpCommand({
      ClientId: process.env.COGNITO_CLIENT_ID,
      Username: email,
      ConfirmationCode: code,
    });

    await cognitoClient.send(command);

    return NextResponse.json({ message: "Email verified successfully." });
  } catch (err) {
    console.error("Error verifying email:", err);

    if (err.name === "CodeMismatchException") {
      return NextResponse.json({ error: "Invalid verification code." }, { status: 400 });
    }
    if (err.name === "ExpiredCodeException") {
      return NextResponse.json({ error: "Verification code has expired." }, { status: 400 });
    }
    if (err.name === "NotAuthorizedException" && err.message?.includes("CONFIRMED")) {
      return NextResponse.json({ alreadyConfirmed: true });
    }

    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
