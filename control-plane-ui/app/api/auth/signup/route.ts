import { NextResponse } from "next/server";
import { CognitoIdentityProviderClient, SignUpCommand } from "@aws-sdk/client-cognito-identity-provider";

const cognitoClient = new CognitoIdentityProviderClient({ region: process.env.AWS_REGION_AUTH });

export async function POST(req: Request) {
  const { email, firstName, lastName, password } = await req.json();

  if (!email || !firstName || !lastName || !password) {
    return NextResponse.json(
      { error: "Email, first name, last name, and password are required." },
      { status: 400 }
    );
  }

  try {
    const command = new SignUpCommand({
      ClientId: process.env.COGNITO_CLIENT_ID,
      Username: email,
      Password: password,
      UserAttributes: [
        { Name: "given_name", Value: firstName },
        { Name: "family_name", Value: lastName },
        { Name: "email", Value: email },
      ],
    });

    await cognitoClient.send(command);

    return NextResponse.json({ message: "Signup successful!" });
  } catch (err) {
    console.error("Error during signup:", err);

    if (err.name === "UsernameExistsException") {
      return NextResponse.json({ error: "User already exists." }, { status: 400 });
    }
    if (err.name === "InvalidPasswordException") {
      return NextResponse.json(
        { error: "Password does not meet the complexity requirements." },
        { status: 400 }
      );
    }
    if (err.name === "InvalidParameterException") {
      return NextResponse.json({ error: "Invalid input parameters." }, { status: 400 });
    }
    if (err.name === "NotAuthorizedException") {
      return NextResponse.json({ error: "Not authorized." }, { status: 403 });
    }
    if (err.name === "TooManyRequestsException") {
      return NextResponse.json(
        { error: "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    return NextResponse.json({ error: "An unexpected error occurred." }, { status: 500 });
  }
}
