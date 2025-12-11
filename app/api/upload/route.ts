import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { put } from "@vercel/blob";

// Tell Next.js we accidentally using node APIs if we were using fs,
// but strictly speaking we are edge compatible now?
// Actually sticking to Node runtime is safer for Prisma + Auth.
export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = session.user as any;

  // Only admin and creator can upload
  if (user.role !== "admin" && user.role !== "creator") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const challengeId = formData.get("challengeId") as string;

    if (!file || !challengeId) {
      return NextResponse.json(
        { error: "Missing file or challengeId" },
        { status: 400 }
      );
    }

    // Upload to Vercel Blob
    // We add challengeId to filename to organize/avoid collisions if needed,
    // though blob url is unique.
    const filename = `${challengeId}-${file.name}`;

    // Note: Vercel Blob requires BLOB_READ_WRITE_TOKEN env var
    const blob = await put(filename, file, {
      access: "public",
    });

    // Save file record to database with the Blob URL
    const fileRecord = await prisma.file.create({
      data: {
        challengeId,
        fileName: file.name,
        fileUrl: blob.url,
      },
    });

    return NextResponse.json(fileRecord, { status: 201 });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
