import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import { getDb } from "@/db";
import { isGoogleAuthConfigured } from "@/lib/env";
import { users, profiles } from "@/db/schema";
import { eq } from "drizzle-orm";

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  providers: isGoogleAuthConfigured()
    ? [
        Google({
          clientId: process.env.AUTH_GOOGLE_ID!,
          clientSecret: process.env.AUTH_GOOGLE_SECRET!,
        }),
      ]
    : [],
  session: { strategy: "jwt" },
  callbacks: {
    async jwt({ token, user }) {
      const userId = user?.id ?? token.sub;
      if (!userId) return token;
      const db = getDb();
      if (db) {
        const row = await db.query.users.findFirst({
          where: eq(users.id, userId),
        });
        token.role = row?.role ?? "customer";
      } else {
        token.role = "customer";
      }
      token.sub = userId;
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? "";
        session.user.role =
          (token.role as typeof session.user.role) ?? "customer";
      }
      return session;
    },
  },
  events: {
    async signIn({ user, account }) {
      const db = getDb();
      if (!db || !user.id || !user.email || account?.provider !== "google") {
        return;
      }
      await db
        .insert(users)
        .values({
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
          role: "customer",
        })
        .onConflictDoUpdate({
          target: users.id,
          set: {
            name: user.name,
            image: user.image,
            updatedAt: new Date(),
          },
        });
      const existing = await db.query.profiles.findFirst({
        where: eq(profiles.userId, user.id),
      });
      if (!existing) {
        const display =
          user.name?.trim() || `SIAN User ${user.id.slice(-6)}`;
        await db.insert(profiles).values({
          userId: user.id,
          displayName: display,
          locale: "ar",
        });
      }
    },
  },
});