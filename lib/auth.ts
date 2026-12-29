import { betterAuth } from "better-auth"
import { APIError } from "better-auth/api"
import { MongoClient, ObjectId, type Db } from "mongodb"
import { mongodbAdapter } from "@better-auth/mongo-adapter"

const dbUri = process.env.BETTER_AUTH_DB_URI || "mongodb://127.0.0.1:27017"
const dbName = process.env.DB_NAME || "bechedaw"

export const BLOCKED_ACCOUNT_MESSAGE =
  "Your account has been suspended. Please contact Bechedaw.com support."

const cleanAuthUrl =
  process.env.BETTER_AUTH_URL?.split("#")[0].trim() || "http://localhost:3000"

const trustedOrigins = Array.from(
  new Set(
    [
      cleanAuthUrl,
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/+$/, ""),
      process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : undefined,
      process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : undefined,
      "http://localhost:3000",
      "http://127.0.0.1:3000",
    ].filter((origin): origin is string => Boolean(origin))
  )
)

type MongoConnection = {
  client: MongoClient
  db: Db
}

type AuthState = {
  auth: ReturnType<typeof createAuth> | null
  connection: MongoConnection | null
  connecting: Promise<MongoConnection> | null
}

// Serverless functions are reused across requests, so keep the connection (and the
// Better Auth instance built on it) on globalThis. This survives module reloads in
// dev and avoids opening a new MongoDB client on every invocation.
const globalForAuth = globalThis as typeof globalThis & {
  __bechedawAuthState?: AuthState
}

const state: AuthState = (globalForAuth.__bechedawAuthState ??= {
  auth: null,
  connection: null,
  connecting: null,
})

function resetState(connection?: MongoConnection) {
  if (connection && state.connection !== connection) return
  state.connection = null
  state.connecting = null
  state.auth = null
}

async function openConnection(): Promise<MongoConnection> {
  const client = new MongoClient(dbUri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 15000,
    connectTimeoutMS: 15000,
  })

  try {
    await client.connect()
  } catch (error) {
    await client.close().catch(() => undefined)
    throw error
  }

  const connection = { client, db: client.db(dbName) }

  // If the pool/topology closes later (network blip, idle eviction, etc.), drop the
  // cached connection and auth instance so the next request reconnects cleanly
  // instead of failing forever with "MongoTopologyClosedError: Topology is closed".
  client.on("topologyClosed", () => {
    resetState(connection)
  })

  return connection
}

async function getMongoConnection(): Promise<MongoConnection> {
  if (state.connection) return state.connection

  if (!state.connecting) {
    state.connecting = (async () => {
      try {
        // One retry: a single failed cold-start connect must never brick the instance.
        let lastError: unknown
        for (let attempt = 0; attempt < 2; attempt++) {
          try {
            const connection = await openConnection()
            state.connection = connection
            return connection
          } catch (error) {
            lastError = error
          }
        }
        throw lastError
      } finally {
        if (!state.connection) state.connecting = null
      }
    })()
  }

  return state.connecting
}

function createAuth(connection: MongoConnection) {
  const { client, db } = connection

  return betterAuth({
    baseURL: cleanAuthUrl,
    trustedOrigins,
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
}

/**
 * Returns the Better Auth instance, connecting to MongoDB lazily and replacing the
 * client/instance if the previous connection failed or was closed.
 */
export async function getAuth() {
  if (state.auth) return state.auth

  const connection = await getMongoConnection()

  if (state.connection !== connection) {
    // Connection was reset while we were awaiting; try again with the fresh one.
    return getAuth()
  }

  if (!state.auth) {
    state.auth = createAuth(connection)
  }

  return state.auth
}

export type AppAuth = ReturnType<typeof createAuth>
