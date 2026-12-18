import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import {
  createPageSeo,
  deletePageSeo,
  getAllPageSeo,
  upsertPageSeo,
  type PageSeoRecord,
} from "@/lib/adminStore";

function revalidateSeoTargets(routePath: string) {
  try {
    revalidatePath(routePath);
  } catch {
    // ignore non-exact routes with query strings
  }
  revalidatePath("/sitemap.xml");
  revalidatePath("/llms.txt");
  revalidatePath("/llms.text");
}

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const pages = await getAllPageSeo();
  return NextResponse.json({ pages });
}

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as PageSeoRecord;
    if (!body.route_path?.trim() || !body.title?.trim()) {
      return NextResponse.json(
        { error: "Route path and SEO title are required." },
        { status: 400 }
      );
    }

    if (body.json_ld?.trim()) {
      try {
        JSON.parse(body.json_ld);
      } catch {
        return NextResponse.json(
          { error: "Custom JSON-LD must be valid JSON." },
          { status: 400 }
        );
      }
    }

    const saved = await createPageSeo(body);
    revalidateSeoTargets(saved.route_path);
    const pages = await getAllPageSeo();
    return NextResponse.json({ success: true, page: saved, pages }, { status: 201 });
  } catch (err) {
    const msg = (err as Error).message;
    const status = msg.includes("already exists") ? 409 : 400;
    return NextResponse.json({ error: msg }, { status });
  }
}

export async function PUT(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as PageSeoRecord;
    if (!body.route_path?.trim() || !body.title?.trim()) {
      return NextResponse.json(
        { error: "Route path and SEO title are required." },
        { status: 400 }
      );
    }

    if (body.json_ld?.trim()) {
      try {
        JSON.parse(body.json_ld);
      } catch {
        return NextResponse.json(
          { error: "Custom JSON-LD must be valid JSON." },
          { status: 400 }
        );
      }
    }

    const saved = await upsertPageSeo(body);
    revalidateSeoTargets(saved.route_path);
    const pages = await getAllPageSeo();
    return NextResponse.json({ success: true, page: saved, pages });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const route = searchParams.get("route");
  if (!route) return NextResponse.json({ error: "Missing route parameter" }, { status: 400 });

  await deletePageSeo(route);
  revalidateSeoTargets(route);
  const pages = await getAllPageSeo();
  return NextResponse.json({ success: true, pages });
}
