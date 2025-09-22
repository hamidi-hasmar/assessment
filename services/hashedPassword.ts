import crypto from "crypto";
import { ApiError } from "./ApiError/ApiError";

export const hashedPassword = (password: string) => {
  const secretKey = process.env.SECRET_KEY;
  if (!secretKey) {
    throw new ApiError("SECRET_KEY is not set", 500);
  }
  const hashedPassword = crypto
    .createHmac("sha256", secretKey)
    .update(password)
    .digest("hex");

  return hashedPassword;
};
