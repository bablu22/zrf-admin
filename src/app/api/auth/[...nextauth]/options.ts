import axios from "axios";
import NextAuth, { AuthOptions } from "next-auth";
import { JWT } from "next-auth/jwt";
import CredentialsProvider from "next-auth/providers/credentials";
import { getPublicApiUrl } from "@/config/env";

export type CustomeSession = {
  user?: CustomUser;
  expires: string;
};

export type CustomUser = {
  id?: string | null;
  email?: string | null;
  image?: string | null;
  token?: string | null;
};

export const authOptions: AuthOptions = {
  pages: {
    signIn: "/",
  },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: {
          label: "Email",
          type: "email",
          placeholder: "Enter your email",
        },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        try {
          const { data } = await axios.post(
            `${getPublicApiUrl()}/auth/login`,
            credentials,
          );
          const user = data?.data?.user;
          if (user) {
            return user;
          }
        } catch {
          return null;
        }
        return null;
      },
    }),
  ],
  callbacks: {
    async session({
      session,
      token,
    }: {
      session: CustomeSession;
      user: CustomUser;
      token: JWT;
    }) {
      session.user = token.user as CustomUser;
      return session;
    },
    async jwt({ token, user }: { token: JWT; user: CustomUser | null }) {
      if (user) {
        token.user = user;
      }
      return token;
    },
  },
};

export default NextAuth(authOptions);
