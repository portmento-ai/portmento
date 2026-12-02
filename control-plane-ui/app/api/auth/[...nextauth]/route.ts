import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { cognitoSignIn, cognitoSignInWithToken } from "@/lib/auth/cognito/signin";
import { jwtDecode } from "jwt-decode";
import { CognitoChallengeError } from "@/lib/auth/CognitoChallengeError";

const cognitoClientId = process.env.COGNITO_CLIENT_ID;

const handler = NextAuth({
  providers: [
    CredentialsProvider({
      name: "Email and Password",
      id: "cognito-email-password",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials) return null;
        const { email, password } = credentials;

        try {
          const result = await cognitoSignIn(email, password, cognitoClientId);

          if (result.ChallengeName) {
            throw new CognitoChallengeError(
              result.ChallengeName,
              result.Session || null,
              email
            );
          }

          if (!result.AuthenticationResult?.IdToken) {
            throw new Error(JSON.stringify({ error: "Authentication failed" }));
          }

          const idToken = result.AuthenticationResult.IdToken;
          const decoded = jwtDecode<{ sub: string }>(idToken);

          return {
            id: decoded.sub,
            email,
            accessToken: result.AuthenticationResult.AccessToken,
            idToken,
            refreshToken: result.AuthenticationResult.RefreshToken,
          };
        } catch (error) {
          if (error instanceof CognitoChallengeError) {
            throw new Error(
              JSON.stringify({
                challengeName: error.challengeName,
                session: error.session,
                email: error.email,
              })
            );
          }

          // @ts-ignore
          if (error.name === "PasswordResetRequiredException") {
            throw new Error(
              JSON.stringify({
                challengeName: "NEW_PASSWORD_REQUIRED",
                session: error.Session || null,
                email,
              })
            );
          } else if (
            error.name === "UserNotFoundException" ||
            error.name === "NotAuthorizedException"
          ) {
            throw new Error(JSON.stringify({ error: "Invalid email or password" }));
          }

          console.error("Unexpected error in authorize function:", error);
          throw new Error(JSON.stringify({ error: "Unexpected error occurred" }));
        }
      },
    }),
    CredentialsProvider({
      name: "Token Refresh",
      id: "cognito-refresh-token",
      credentials: {
        refreshToken: { label: "Refresh Token", type: "text" },
      },
      async authorize(credentials) {
        if (!credentials) return null;
        const { refreshToken } = credentials;
        try {
          const result = await cognitoSignInWithToken(refreshToken);

          if (!result.AuthenticationResult?.IdToken) {
            throw new Error("Token refresh failed");
          }

          const idToken = result.AuthenticationResult.IdToken;
          const decoded = jwtDecode<{ sub: string }>(idToken);

          return {
            id: decoded.sub,
            accessToken: result.AuthenticationResult.AccessToken,
            idToken,
            refreshToken: refreshToken,
          };
        } catch (error) {
          console.error("Error refreshing token:", error);
          throw new Error("Failed to refresh token");
        }
      },
    }),
  ],
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.accessToken = user.accessToken;
        token.idToken = user.idToken;
        token.refreshToken = user.refreshToken;

        const decodedIdToken = jwtDecode(token.idToken);
        token.firstName = decodedIdToken.given_name;
        token.lastName = decodedIdToken.family_name;
        token.username = decodedIdToken.nickname;
        token.email = decodedIdToken.email;
        token.sub = decodedIdToken.sub;
        token.tenant_id = decodedIdToken["custom:tenant_id"];
      }
      return token;
    },
    async session({ session, token }) {
      session.accessToken = token.accessToken;
      session.idToken = token.idToken;
      session.refreshToken = token.refreshToken;

      const decodedIdToken = jwtDecode(token.idToken);
      session.user.firstName = decodedIdToken.given_name;
      session.user.lastName = decodedIdToken.family_name;
      session.user.sub = decodedIdToken.sub;
      session.user.tenant_id = decodedIdToken["custom:tenant_id"];

      return session;
    },
    async signOut({ token }) {
      if (token?.refreshToken) {
        await fetch("/api/auth/revoke-token", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ refreshToken: token.refreshToken }),
        });
      }
      return true;
    },
  },
  pages: {
    signIn: "/signin",
  },
});

export { handler as GET, handler as POST };
