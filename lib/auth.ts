import * as jose from "jose";
import bcrypt from "bcryptjs";
import type { JWTPayload } from "./types";

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET!);
const JWT_EXPIRES_IN = "6h"; // 6 hours default duration

export async function generateToken(
  payload: Omit<JWTPayload, "iat" | "exp">
): Promise<string> {
  return new jose.SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime(JWT_EXPIRES_IN)
    .setIssuedAt()
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<JWTPayload | null> {
  try {
    // console.debug("[Auth] Token was received:", token);
    const { payload } = await jose.jwtVerify<JWTPayload>(token, JWT_SECRET);
    // console.debug("[Auth] Token verified successfully:", payload);
    return payload;
  } catch (error) {
    console.error("[Auth] Token verification failed:", error);
    return null;
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12);
}

export async function comparePassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export function getClientIP(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const realIP = request.headers.get("x-real-ip");

  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }

  if (realIP) {
    return realIP;
  }

  return "unknown";
}
