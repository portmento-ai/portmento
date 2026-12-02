import { NextResponse } from "next/server";
import {
  CognitoIdentityProviderClient,
  ResendConfirmationCodeCommand,
} from "@aws-sdk/client-cognito-identity-provider";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION_AUTH });

export async function POST(req: Request) {
  const { email } = await req.json();

  if (!email) {
    return NextResponse.json({ error: "Email is required." }, { status: 400 });
  }

  try {
    const command = new ResendConfirmationCodeCommand({
      ClientId: process.env.COGNITO_CLIENT_ID,
      Username: email,
    });

    await cognitoClient.send(command);

    return NextResponse.json({ message: "Confirmation code resent successfully." });
  } catch (err) {
    console.error("Error resending confirmation code:", err);

    if (err.name === "UserNotFoundException") {
      return NextResponse.json({ error: "User not found." }, { status: 400 });
    }
    if (err.name === "InvalidParameterException") {
      return NextResponse.json(
        { error: "Invalid request. Please check your input." },
        { status: 400 }
      );
    }

    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
