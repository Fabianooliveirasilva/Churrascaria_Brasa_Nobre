import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { shouldUseSecureCookie } from "@/lib/cookie-security";
import { prisma } from "./db";

export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "postgresql" }),
  emailAndPassword: { enabled: true, disableSignUp: true },
  user: {
    additionalFields: {
      role: { type: "string", defaultValue: "ADMIN", input: false },
    },
  },
  advanced: {
    shouldUseSecureCookies: false,
    defaultCookieAttributes: {
      httpOnly: true,
      sameSite: "lax",
      secure: shouldUseSecureCookie(
        process.env.NODE_ENV,
        process.env.BETTER_AUTH_URL,
      ),
    },
  },
  plugins: [nextCookies()],
});
