import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import {
  deleteMenuCategory,
  deleteMenuItem,
  getMenuAdmin,
  upsertMenuCategory,
  upsertMenuItem,
} from "@/lib/adminDynamicStore";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const categories = await getMenuAdmin();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      kind: "category" | "item";
      payload: Record<string, unknown>;
    };

    if (body.kind === "category") {
      await upsertMenuCategory({
        id: body.payload.id as string | number | undefined,
        slug: String(body.payload.slug || body.payload.name || ""),
        name: String(body.payload.name || ""),
        description: body.payload.description ? String(body.payload.description) : null,
        sortOrder: Number(body.payload.sortOrder || 0),
      });
    } else if (body.kind === "item") {
      await upsertMenuItem({
        id: body.payload.id as string | number | undefined,
        categorySlug: String(body.payload.categorySlug || ""),
        name: String(body.payload.name || ""),
        description: String(body.payload.description || ""),
        fullDescriptionNote: body.payload.fullDescriptionNote
          ? String(body.payload.fullDescriptionNote)
          : null,
        isVeg: Boolean(body.payload.isVeg),
        isSpicy: Boolean(body.payload.isSpicy),
        isBestSeller: Boolean(body.payload.isBestSeller),
        prices: Array.isArray(body.payload.prices)
          ? (body.payload.prices as Array<{ label: string; value: string }>)
          : [{ label: "Regular", value: "$0.00" }],
        localImage: body.payload.localImage ? String(body.payload.localImage) : null,
        sortOrder: Number(body.payload.sortOrder || 0),
      });
    } else {
      return NextResponse.json({ error: "Invalid menu operation." }, { status: 400 });
    }

    revalidatePath("/menu");
    revalidatePath("/");
    return NextResponse.json({ success: true, categories: await getMenuAdmin() });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const kind = searchParams.get("kind");
  const id = searchParams.get("id");
  if (!kind || !id) {
    return NextResponse.json({ error: "Missing kind or id" }, { status: 400 });
  }

  if (kind === "category") await deleteMenuCategory(id);
  else if (kind === "item") await deleteMenuItem(id);
  else return NextResponse.json({ error: "Invalid kind" }, { status: 400 });

  revalidatePath("/menu");
  return NextResponse.json({ success: true, categories: await getMenuAdmin() });
}
