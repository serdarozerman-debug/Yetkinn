import { NextRequest, NextResponse } from "next/server";
import { auth } from "../../../../../../../auth";
import { prisma } from "@yetkinn/database";

// Check if S3 is configured
const S3_CONFIGURED = process.env.AWS_ACCESS_KEY_ID && process.env.AWS_SECRET_ACCESS_KEY && process.env.AWS_S3_BUCKET;

// GET /api/users/me/avatar — Get presigned URL for upload
export async function GET() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    if (!S3_CONFIGURED) {
      // Fallback: Return upload endpoint for base64 upload
      return NextResponse.json({
        success: true,
        data: {
          method: "direct",
          uploadUrl: "/api/users/me/avatar",
        },
      });
    }

    // S3 presigned URL generation
    const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
    const { getSignedUrl } = await import("@aws-sdk/s3-request-presigner");

    const s3Client = new S3Client({
      region: process.env.AWS_REGION || "eu-central-1",
      credentials: {
        accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      },
    });

    const key = `avatars/${session.user.id}/${Date.now()}.jpg`;
    const command = new PutObjectCommand({
      Bucket: process.env.AWS_S3_BUCKET!,
      Key: key,
      ContentType: "image/jpeg",
      Metadata: {
        userId: session.user.id,
      },
    });

    const uploadUrl = await getSignedUrl(s3Client, command, { expiresIn: 3600 });
    const avatarUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION || "eu-central-1"}.amazonaws.com/${key}`;

    return NextResponse.json({
      success: true,
      data: { uploadUrl, key, avatarUrl, expiresIn: 3600 },
    });
  } catch (error) {
    console.error("[AVATAR_GET]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// POST /api/users/me/avatar — Direct upload (fallback when S3 not configured)
export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const contentType = req.headers.get("content-type") || "";

    // Handle multipart form data
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File;

      if (!file) {
        return NextResponse.json({ success: false, error: "Dosya bulunamadı" }, { status: 400 });
      }

      // Validate file
      if (!file.type.startsWith("image/")) {
        return NextResponse.json({ success: false, error: "Sadece resim dosyaları yüklenebilir" }, { status: 400 });
      }

      if (file.size > 5 * 1024 * 1024) {
        return NextResponse.json({ success: false, error: "Dosya boyutu maksimum 5MB olabilir" }, { status: 400 });
      }

      if (S3_CONFIGURED) {
        // Upload to S3
        const { S3Client, PutObjectCommand } = await import("@aws-sdk/client-s3");
        const s3Client = new S3Client({
          region: process.env.AWS_REGION || "eu-central-1",
          credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
          },
        });

        const key = `avatars/${session.user.id}/${Date.now()}-${file.name}`;
        const buffer = Buffer.from(await file.arrayBuffer());

        await s3Client.send(
          new PutObjectCommand({
            Bucket: process.env.AWS_S3_BUCKET!,
            Key: key,
            Body: buffer,
            ContentType: file.type,
            Metadata: { userId: session.user.id },
          })
        );

        const avatarUrl = `https://${process.env.AWS_S3_BUCKET}.s3.${process.env.AWS_REGION || "eu-central-1"}.amazonaws.com/${key}`;

        await prisma.user.update({
          where: { id: session.user.id },
          data: { avatarUrl },
        });

        return NextResponse.json({ success: true, data: { avatarUrl } });
      } else {
        // Fallback: Store as base64 data URL (for development without S3)
        const bytes = await file.arrayBuffer();
        const base64 = Buffer.from(bytes).toString("base64");
        const dataUrl = `data:${file.type};base64,${base64}`;

        // For MVP without S3, we store a placeholder URL
        // In production, this should use S3 or another storage service
        const avatarUrl = `/api/users/me/avatar/image?t=${Date.now()}`;

        await prisma.user.update({
          where: { id: session.user.id },
          data: { avatarUrl: dataUrl.slice(0, 1000) }, // Truncate for DB - this is a fallback
        });

        return NextResponse.json({
          success: true,
          data: { avatarUrl: dataUrl },
          warning: "S3 not configured - using base64 fallback (not suitable for production)",
        });
      }
    }

    // Handle JSON with avatarUrl (for S3 callback)
    const { avatarUrl } = await req.json();

    if (!avatarUrl) {
      return NextResponse.json({ success: false, error: "avatarUrl gerekli" }, { status: 400 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { avatarUrl },
    });

    return NextResponse.json({ success: true, data: { avatarUrl } });
  } catch (error) {
    console.error("[AVATAR_POST]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}

// DELETE /api/users/me/avatar — Remove avatar
export async function DELETE() {
  try {
    const session = await auth();
    if (!session?.user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: { avatarUrl: null },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[AVATAR_DELETE]", error);
    return NextResponse.json({ success: false, error: "Sunucu hatası" }, { status: 500 });
  }
}
