import { CognitoIdentityProviderClient, RevokeTokenCommand } from "@aws-sdk/client-cognito-identity-provider";

const cognitoClient = new CognitoIdentityProviderClient({
  region: process.env.AWS_REGION,
});

/**
 * Revokes a Cognito refresh token.
 * @param refreshToken - The token to be revoked.
 * @throws Error if the revocation fails.
 */
export async function revokeCognitoToken(refreshToken: string) {
  if (!refreshToken) {
    throw new Error("Refresh token is required");
  }

  const command = new RevokeTokenCommand({
    Token: refreshToken,
    ClientId: process.env.COGNITO_CLIENT_ID!,
  });

  try {
    await cognitoClient.send(command);
    return { message: "Token revoked successfully." };
  } catch (error) {
    console.error("Error revoking token:", error);
    throw new Error("Failed to revoke token.");
  }
}