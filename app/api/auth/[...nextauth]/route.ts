import NextAuth, { NextAuthOptions } from "next-auth";
import GitHubProvider from "next-auth/providers/github";

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: "jwt",
  },
  providers: [
    GitHubProvider({
      clientId: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      authorization: {
        params: {
          scope: "repo read:user read:org",
        },
      },
    }),
  ],
  callbacks: {
    async jwt({ token, account }) {
      // Save the access token from the provider to the token object at first login
      if (account?.access_token) {
        token.accessToken = account.access_token;
        token.provider = account.provider;
      }
      return token;
    },
    async session({ session, token }) {
      // Make the token accessible in the client-side session
      session.accessToken = token.accessToken as string;
      return session;
    },
  },
  pages: {
    signIn: "/", // Redirect to your landing page after login
  },
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
