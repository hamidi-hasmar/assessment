import { getSecureWord } from "@/services/getSecureWord/getSecureWord.service";
import { ApiError } from "@/services/ApiError/ApiError";

export async function POST(request: Request) {
  try {
    const { username } = await request.json();

    if (!username) {
      throw new ApiError("username is required", 400);
    }

    const secureWord = await getSecureWord(username);

    return new Response(JSON.stringify(secureWord), {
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
