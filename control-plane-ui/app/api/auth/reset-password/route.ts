import { NextResponse } from "next/server";
import { CognitoIdentityProviderClient, ConfirmForgotPasswordCommand } from "@aws-sdk/client-cognito-identity-provider";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION_AUTH });

export async function POST(req: Request) {
  const { email, code: verificationCode, newPassword } = await req.json();

  if (!email || !verificationCode || !newPassword) {
    console.log("Error in reset password, did not receive all required fields", {
      email,
      verificationCode,
      newPassword,
    });
    return NextResponse.json(
      { error: "Email, code, and new password are required" },
      { status: 400 }
    );
  }

  try {
    const command = new ConfirmForgotPasswordCommand({
      ClientId: process.env.COGNITO_CLIENT_ID,
      Username: email,
      ConfirmationCode: verificationCode,
      Password: newPassword,
    });

    await cognitoClient.send(command);

    return NextResponse.json({ message: "Password reset successfully." });
  } catch (err) {
    console.error("Error resetting password:", err);
    return NextResponse.json({ error: "Failed to reset password." }, { status: 500 });
  }
}
