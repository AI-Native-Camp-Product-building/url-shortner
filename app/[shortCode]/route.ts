import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ shortCode: string }> }
) {
  const { shortCode } = await params;

  const record = await prisma.url.findUnique({
    where: { shortCode },
  });

  if (!record) {
    return NextResponse.json({ error: "Short code not found" }, { status: 404 });
  }

  return NextResponse.redirect(new URL(record.originalUrl), 302);
}
