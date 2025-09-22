import { NextRequest } from "next/server";
import { ApiError } from "@/services/ApiError/ApiError";
import { getSession, setSession } from "@/services/getSecureWord/sessionStore";
import { generateMfaCode } from "@/services/mfaCode/verifyMfa.service";
import { NextResponse } from "next/server";

const secretKey = process.env.SECRET_KEY || "123asdf";

export async function POST(req: NextRequest) {
  try {
    const { username, code } = await req.json();
    if (!username || !code) {
      throw new ApiError("username and code are required", 400);
    }

    const validCode = generateMfaCode(secretKey);
    let session = getSession(username);

    if (!session) {
      throw new ApiError("No session for this user", 400);
    }

    if (!validCode) {
      throw new ApiError("Code generation failed", 500);
    }

    if (!session.mfaCode) {
      session.mfaCode = validCode;
      session.mfaAttempts = 0;
      session.locked = false;
      setSession(username, session);
    }

    console.log(session.mfaCode);

    if (session.locked) {
      throw new ApiError("MFA locked due to too many attempts", 403);
    }

    if (code !== session.mfaCode) {
      session.mfaAttempts = (session.mfaAttempts ?? 0) + 1;
      if (session.mfaAttempts === 3) {
        session.locked = true;
        throw new ApiError("Too many attempts, account locked", 403);
      }
      throw new ApiError(
        `Invalid MFA code. Attempts left: ${3 - session.mfaAttempts}`,
        401
      );
    }

    const res = NextResponse.json({ data: session }, { status: 200 });

    res.cookies.set("session", JSON.stringify(session), {
      httpOnly: true,
    });

    return res;
  } catch (error: any) {
    return new Response(
      JSON.stringify({ error: error.message || "Invalid MFA" }),
      { status: error.statusCode || 500 }
    );
  }
}
