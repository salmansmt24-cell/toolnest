import { betterAuth } from "better-auth";
import { Pool } from "pg";
import { APIError } from "better-auth/api";

const connectionString = process.env.DATABASE_URL;
// Do not throw during Next.js build when preview environments omit database
// credentials. Actual database-backed requests will fail at runtime until
// DATABASE_URL is configured for that environment.
export const pool = new Pool({
  ...(connectionString ? { connectionString } : {}),
  max: 5,
  ssl: connectionString && !connectionString.includes("localhost")
    ? { rejectUnauthorized: true }
    : undefined,
});

const adminEmail = (process.env.ADMIN_EMAIL || "salman.smt24@gmail.com").trim().toLowerCase();
const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const auth = betterAuth({
  database: pool,
  baseURL: process.env.BETTER_AUTH_URL || process.env.NEXT_PUBLIC_SITE_URL,
  secret: process.env.BETTER_AUTH_SECRET,
  trustedOrigins: [
    process.env.NEXT_PUBLIC_SITE_URL || "https://toolnest-black.vercel.app",
    "https://toolnest-git-feat-toolnest-user-experience-suite-toi-toi.vercel.app",
  ],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 12,
    autoSignIn: true,
  },
  ...(googleClientId && googleClientSecret
    ? { socialProviders: { google: { clientId: googleClientId, clientSecret: googleClientSecret } } }
    : {}),
  user: {
    additionalFields: {
      role: { type: "string", required: false, defaultValue: "user", input: false },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user) => {
          if (user.email.trim().toLowerCase() !== adminEmail) {
            throw new APIError("FORBIDDEN", { message: "ToolNest admin registration is restricted." });
          }
          return { data: { ...user, role: "admin" } };
        },
      },
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;
