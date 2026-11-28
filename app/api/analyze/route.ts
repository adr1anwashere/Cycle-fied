import { NextResponse } from "next/server";
import { getServerEnv } from "@/lib/env";
import { ApiError, mapErrorToResponse } from "@/lib/errors";
import { analyzeImage } from "@/lib/gemini";
import { validateImageUpload } from "@/lib/imageValidation";
import { analyzeRateLimiter, getClientIp } from "@/lib/rateLimit";

export async function POST(request: Request): Promise<NextResponse> {
  const startedAt = Date.now();

  try {
    const { servicePaused } = getServerEnv();
    if (servicePaused) {
      throw new ApiError("SERVICE_PAUSED");
    }

    const clientIp = getClientIp(request);
    if (!analyzeRateLimiter.check(clientIp).allowed) {
      throw new ApiError("RATE_LIMITED");
    }

    let formData: FormData;
    try {
      formData = await request.formData();
    } catch {
      throw new ApiError("INVALID_IMAGE", "Expected a multipart/form-data upload.");
    }

    const file = formData.get("image");
    if (!(file instanceof File)) {
      throw new ApiError("INVALID_IMAGE", "Missing 'image' file field.");
    }

    const arrayBuffer = await file.arrayBuffer();
    const bytes = new Uint8Array(arrayBuffer);
    const detectedMime = validateImageUpload(bytes, file.type);

    const result = await analyzeImage(bytes, detectedMime);

    console.info(
      JSON.stringify({
        route: "/api/analyze",
        status: 200,
        durationMs: Date.now() - startedAt,
      })
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const { status, body } = mapErrorToResponse(error);

    console.error(
      JSON.stringify({
        route: "/api/analyze",
        status,
        code: body.error.code,
        durationMs: Date.now() - startedAt,
      })
    );

    return NextResponse.json(body, { status });
  }
}
