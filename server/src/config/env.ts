import "dotenv/config";

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
    throw new Error("MONGO_URI is missing in the .env file");
}

const NODE_ENV = process.env.NODE_ENV ?? "development";
const JWT_SECRET = process.env.JWT_SECRET ?? "dev-only-jwt-secret-change-in-prod";

if (NODE_ENV === "production" && !process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET must be set in production");
}

export const env = {
    PORT: Number(process.env.PORT) || 5000,
    NODE_ENV,
    MONGO_URI,
    CLIENT_URL: process.env.CLIENT_URL ?? "http://localhost:3000",
    JWT_SECRET,
} as const;
