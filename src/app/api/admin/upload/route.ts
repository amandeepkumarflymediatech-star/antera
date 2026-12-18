import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";

const ALLOWED_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No image file provided." }, { status: 400 });
    }
    const ext = ALLOWED_EXT[file.type] || path.extname(file.name).toLowerCase();
    if (![".jpg", ".jpeg", ".png", ".webp", ".gif"].includes(ext)) {
      return NextResponse.json({ error: "Unsupported image format." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const hash = crypto.createHash("md5").update(buffer).digest("hex");
    const fileName = `${hash}${ext}`;
    const rawFolder = String(formData.get("folder") || "blog").toLowerCase();
    const folder = ["blog", "dishes", "gallery", "seo"].includes(rawFolder) ? rawFolder : "blog";
    const destDir = path.resolve(process.cwd(), "public/assets/uploads", folder);
    await fs.mkdir(destDir, { recursive: true });
    await fs.writeFile(path.join(destDir, fileName), buffer);

    return NextResponse.json({
      success: true,
      url: `/assets/uploads/${folder}/${fileName}`,
    });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 500 });
  }
}
