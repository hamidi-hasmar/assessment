import crypto from "crypto";
import { ApiError } from "@/services/ApiError/ApiError";
import jwt from "jsonwebtoken";
import { getSession, setSession } from "./sessionStore";

export async function getSecureWord(username: string) {
  const issuedAt = Date.now();
  const prevRequest = getSession(username);

  const RATE_LIMIT = 10 * 1000;

  if (prevRequest) {
    const elapsed = issuedAt - prevRequest.issuedAt;
    const remaining = RATE_LIMIT - elapsed;

    if (remaining > 0) {
      const secondsLeft = Math.ceil(remaining / 1000);
      throw new ApiError(`Please wait ${secondsLeft} seconds`, 429);
    }
  }

  const secretKey = process.env.SECRET_KEY || "123asdf";
  if (!secretKey) {
    throw new ApiError("SECRET_KEY is not set", 500);
  }

  const data = `${username}:${issuedAt}`;
  const secureWord = crypto
    .createHmac("sha256", secretKey)
    .update(data)
    .digest("hex");

  setSession(username, { username, secureWord, issuedAt });

  return { username, secureWord, issuedAt };
}

export async function login(
  username: string,
  hashedPassword: string,
  secureWord: string
) {
  const userSession = getSession(username);
  const JWT_SECRET = process.env.JWT_SECRET || "1234asdf";

  if (!hashedPassword) {
    throw new ApiError("Password is required", 400);
  }
  if (!userSession) {
    throw new ApiError("User session not found", 404);
  }
  if (userSession.secureWord !== secureWord) {
    throw new ApiError("Invalid secure word", 401);
  }
  if (userSession.issuedAt + 10 * 1000 < Date.now()) {
    throw new ApiError("Secure word has expired", 401);
  }

  const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: "5m" });

  return { token };
}
