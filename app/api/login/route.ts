import { ApiError } from "@/services/ApiError/ApiError";
import { login } from "@/services/getSecureWord/getSecureWord.service";

export async function POST(request: Request) {
  try {
    const { username, hashedPassword, secureWord } = await request.json();

    if (!username) {
      throw new ApiError("username is required", 400);
    } else if (!hashedPassword) {
      throw new ApiError("hashedPassword is required", 400);
    } else if (!secureWord) {
      throw new ApiError("secureWord is required", 400);
    }

    const result = await login(username, hashedPassword, secureWord);

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    let message = "An unexpected error occurred";
    let status = 500;

    if (error instanceof ApiError) {
      message = error.message;
      status = error.statusCode;
    } else if (error instanceof Error) {
      message = error.message;
    }

    return new Response(JSON.stringify({ error: message }), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  }
}
