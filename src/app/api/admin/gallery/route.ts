import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { addGalleryItem, deleteGalleryItem, getGalleryAdmin } from "@/lib/adminDynamicStore";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({ items: await getGalleryAdmin() });
}

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { src?: string; alt?: string; type?: string };
    if (!body.src?.trim()) {
      return NextResponse.json({ error: "Image URL is required." }, { status: 400 });
    }
    await addGalleryItem({
      src: body.src,
      alt: body.alt || "Antera Gallery",
      type: body.type || "food",
    });
    revalidatePath("/gallery");
    return NextResponse.json({ success: true, items: await getGalleryAdmin() }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  await deleteGalleryItem(id);
  revalidatePath("/gallery");
  return NextResponse.json({ success: true, items: await getGalleryAdmin() });
}
