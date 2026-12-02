import { CognitoIdentityProviderClient, GetIdentityProviderByIdentifierCommand } from "@aws-sdk/client-cognito-identity-provider";

const cognitoClient = new CognitoIdentityProviderClient({
  region: process.env.AWS_REGION,
});

export async function getIdentityProvider(email: string) {
  const domain = email.split("@")[1];

  const params = {
    IdpIdentifier: domain,
    UserPoolId: process.env.COGNITO_USER_POOL_ID!,
  };

  const command = new GetIdentityProviderByIdentifierCommand(params);

  try {
    const data = await cognitoClient.send(command);

    if (!data.IdentityProvider) {
      throw new Error("No IDP found");
    }

    const { ProviderName, ProviderType } = data.IdentityProvider;

    const externalAuthUrl = process.env.EXTERNAL_AUTH_URL!;
    const clientId = process.env.COGNITO_CLIENT_ID!;
    const redirectUri = process.env.COGNITO_REDIRECT_URI!;

    const redirectUrl = `${externalAuthUrl}/login?response_type=code&client_id=${clientId}&redirect_uri=${redirectUri}&idp_identifier=${ProviderName}`;

    return { redirectUrl, providerName: ProviderName, providerType: ProviderType };
  } catch (error) {
    console.error("Error fetching IDP:", error);
    throw new Error("No IDP found");
  }
}