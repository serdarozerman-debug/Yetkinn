import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { LoginSchema } from "@/lib/validations/auth";

export const authConfig: NextAuthConfig = {
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = LoginSchema.safeParse(credentials);
        if (!parsed.success) return null;

        // Import lazily to avoid edge runtime issues
        const { prisma } = await import("@yetkinn/database");
        const { createHash } = await import("crypto");

        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          include: { coachMentorProfile: { select: { id: true, status: true } } },
        });

        if (!user || !user.passwordHash) return null;
        if (user.status !== "ACTIVE") return null;

        const hashedInput = createHash("sha256").update(parsed.data.password).digest("hex");
        if (hashedInput !== user.passwordHash) return null;

        return {
          id: user.id,
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
          image: user.avatarUrl,
          role: user.role,
          firstName: user.firstName,
          lastName: user.lastName,
          hasProfile: !!user.coachMentorProfile,
          onboardingCompleted: !!user.onboardingAnswers,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, account }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role;
        token.firstName = (user as any).firstName;
        token.lastName = (user as any).lastName;
        token.hasProfile = (user as any).hasProfile;
        token.onboardingCompleted = (user as any).onboardingCompleted;
      }

      // Handle Google OAuth - create/link user
      if (account?.provider === "google" && token.email) {
        const { prisma } = await import("@yetkinn/database");
        const existing = await prisma.user.findUnique({
          where: { email: token.email },
          include: { coachMentorProfile: { select: { id: true } } },
        });

        if (existing) {
          token.id = existing.id;
          token.role = existing.role;
          token.firstName = existing.firstName;
          token.lastName = existing.lastName;
          token.hasProfile = !!existing.coachMentorProfile;
          token.onboardingCompleted = !!existing.onboardingAnswers;
        } else {
          // Auto-create user for Google OAuth
          const [firstName = "", ...rest] = (token.name ?? "").split(" ");
          const lastName = rest.join(" ") || "-";
          const newUser = await prisma.user.create({
            data: {
              email: token.email,
              firstName,
              lastName,
              avatarUrl: token.picture ?? null,
              role: "USER",
              emailVerifiedAt: new Date(),
              accounts: {
                create: {
                  provider: "google",
                  providerAccountId: account.providerAccountId,
                  accessToken: account.access_token,
                  refreshToken: account.refresh_token,
                },
              },
            },
          });
          token.id = newUser.id;
          token.role = newUser.role;
          token.firstName = newUser.firstName;
          token.lastName = newUser.lastName;
          token.hasProfile = false;
          token.onboardingCompleted = false;
        }
      }

      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        session.user.role = token.role as string;
        session.user.firstName = token.firstName as string;
        session.user.lastName = token.lastName as string;
        session.user.hasProfile = token.hasProfile as boolean;
        session.user.onboardingCompleted = token.onboardingCompleted as boolean;
      }
      return session;
    },
  },
  pages: {
    signIn: "/auth/login",
    signOut: "/auth/logout",
    error: "/auth/error",
    newUser: "/auth/onboarding",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
};
