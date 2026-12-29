import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { MongoClient, ObjectId } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const dbUri = process.env.BETTER_AUTH_DB_URI || "mongodb://127.0.0.1:27017"
const dbName = process.env.DB_NAME || "bechedaw"
const client = new MongoClient(dbUri)
const db = client.db(dbName)

export const BLOCKED_ACCOUNT_MESSAGE =
  "Your account has been suspended. Please contact Bechedaw.com support."

const cleanAuthUrl =
  process.env.BETTER_AUTH_URL?.split("#")[0].trim() || "http://localhost:3000"

export const auth = betterAuth({
  baseURL: cleanAuthUrl,
  trustedOrigins: [cleanAuthUrl, "http://localhost:3000", "http://127.0.0.1:3000"],
  secret: process.env.BETTER_AUTH_SECRET || "dev-placeholder-secret-change-in-env",
  user: {
    additionalFields: {
      role: {
        type: ["user", "seller", "admin"],
        required: false,
        defaultValue: "user",
        input: true,
        index: true,
      },
      sellerStatus: {
        type: "string",
        required: false,
        defaultValue: "",
        input: false,
      },
      businessName: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      businessDescription: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      isBanned: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      isBlocked: {
        type: "boolean",
        required: false,
        defaultValue: false,
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
    },
  },
  databaseHooks: {
    user: {
      create: {
        before: async (user, ctx) => {
          const cookieHeader =
            ctx?.headers?.get?.("cookie") ||
            ctx?.request?.headers?.get?.("cookie") ||
            ""
          const cookieRole = cookieHeader
            .split(";")
            .map((c) => c.trim())
            .find((c) => c.startsWith("bechedaw_signup_role="))
            ?.split("=")[1]

          const requestedRole =
            user.role === "seller" || cookieRole === "seller" ? "seller" : "user"
          return {
            data: {
              ...user,
              role: requestedRole,
              sellerStatus: requestedRole === "seller" ? "pending" : "",
              isBanned: false,
              isBlocked: false,
            },
          }
        },
      },
    },
    session: {
      create: {
        before: async (session) => {
          const user = await db.collection("user").findOne({
            _id: new ObjectId(session.userId),
          })

          if (user?.isBanned || user?.isBlocked) {
            throw new APIError("FORBIDDEN", {
              code: "ACCOUNT_BLOCKED",
              message: BLOCKED_ACCOUNT_MESSAGE,
            })
          }
        },
      },
    },
  },
  onAPIError: {
    errorURL: "/login",
  },
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 6,
  },
  socialProviders:
    process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
          },
        }
      : undefined,
  database: mongodbAdapter(db, {
    client,
  }),
})
