import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateShortCode } from "@/lib/shortcode";

function isValidUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    const { url } = body;

    if (typeof url !== "string" || url.trim().length === 0) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    if (url.length > 2048) {
      return NextResponse.json({ error: "URL too long (max 2048 characters)" }, { status: 400 });
    }

    if (!isValidUrl(url)) {
      return NextResponse.json(
        { error: "Invalid URL format" },
        { status: 400 }
      );
    }

    const maxAttempts = 10;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      const shortCode = generateShortCode();
      try {
        const record = await prisma.url.create({
          data: { shortCode, originalUrl: url },
        });

        const baseUrl =
          request.headers.get("host") || "localhost:3000";
        const protocol = request.headers.get("x-forwarded-proto") || "http";

        return NextResponse.json({
          shortCode: record.shortCode,
          shortUrl: `${protocol}://${baseUrl}/${record.shortCode}`,
          originalUrl: record.originalUrl,
        });
      } catch (error: unknown) {
        const isUniqueViolation =
          (error instanceof Error && (
            error.message.includes("Unique constraint") ||
            error.message.includes("UNIQUE constraint failed")
          ));
        if (isUniqueViolation) {
          continue;
        }
        throw error;
      }
    }

    return NextResponse.json(
      { error: "Failed to generate unique code" },
      { status: 500 }
    );
  } catch {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
