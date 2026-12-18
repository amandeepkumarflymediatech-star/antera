import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { createBlogPost, getAllBlogsAdmin, type AdminBlogInput } from "@/lib/adminStore";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const blogs = await getAllBlogsAdmin();
  return NextResponse.json({ blogs });
}

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as AdminBlogInput;
    if (!body.title?.trim() || !body.slug?.trim() || !body.contentHtml?.trim()) {
      return NextResponse.json(
        { error: "Title, slug, and content are required." },
        { status: 400 }
      );
    }

    const created = await createBlogPost(body);
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath(`/blog/${created.slug}`);
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ success: true, blog: created }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
