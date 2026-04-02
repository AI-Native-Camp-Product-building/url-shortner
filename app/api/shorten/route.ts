import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { generateShortCode } from "@/lib/shortcode";

function isValidUrl(url: string): boolean {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { url } = body;

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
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
        if (
          error instanceof Error &&
          error.message.includes("Unique constraint")
        ) {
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
