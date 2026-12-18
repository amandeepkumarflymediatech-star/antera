import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import {
  deleteBlogPost,
  getBlogByIdOrSlugAdmin,
  updateBlogPost,
  type AdminBlogInput,
} from "@/lib/adminStore";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const blog = await getBlogByIdOrSlugAdmin(id);
  if (!blog) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ blog });
}

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await context.params;
    const body = (await request.json()) as AdminBlogInput;
    if (!body.title?.trim() || !body.slug?.trim() || !body.contentHtml?.trim()) {
      return NextResponse.json(
        { error: "Title, slug, and content are required." },
        { status: 400 }
      );
    }
    const updated = await updateBlogPost(id, body);
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${updated.slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ success: true, blog: updated });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  await deleteBlogPost(id);
  revalidatePath("/");
  revalidatePath("/blog");
  revalidatePath("/sitemap.xml");
  return NextResponse.json({ success: true });
}
