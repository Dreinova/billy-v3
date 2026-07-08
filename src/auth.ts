import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { login } from "@/lib/billy-sdk";

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        email:    { label: "Email",    type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        try {
          // V2 SDK: POST /billy-user/login → { token, user: { id, documentId, name, email, ... } }
          const result = await login(
            credentials.email as string,
            credentials.password as string
          );

          if (!result?.token) {
            console.error("[auth] Login returned no token:", JSON.stringify(result));
            return null;
          }

          return {
            id:         String(result.user.id),
            documentId: result.user.documentId ?? String(result.user.id),
            name:       result.user.name,
            email:      result.user.email,
            balance:    result.user.balance ?? 0,
            plan:       result.user.plan ?? null,
            jwt:        result.token,
          };
        } catch (e) {
          console.error("[auth] authorize() error:", e instanceof Error ? e.message : e);
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.documentId = (user as Record<string, unknown>).documentId;
        token.balance    = (user as Record<string, unknown>).balance;
        token.plan       = (user as Record<string, unknown>).plan;
        token.jwt        = (user as Record<string, unknown>).jwt;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        const u = session.user as unknown as Record<string, unknown>;
        u.documentId = token.documentId;
        u.balance    = token.balance;
        u.plan       = token.plan;
        u.jwt        = token.jwt;
      }
      return session;
    },
  },
  pages: {
    signIn: "/login",
    error:  "/login",
  },
  session: { strategy: "jwt" },
});
