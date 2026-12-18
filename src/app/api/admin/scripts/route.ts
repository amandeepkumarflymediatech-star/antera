import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import { getGlobalScripts, saveGlobalScripts } from "@/lib/adminStore";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const scripts = await getGlobalScripts();
  return NextResponse.json(scripts);
}

export async function PUT(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      global_header_scripts?: string;
      global_footer_scripts?: string;
    };
    const payload = {
      global_header_scripts: body.global_header_scripts || "",
      global_footer_scripts: body.global_footer_scripts || "",
    };
    await saveGlobalScripts(payload);
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, ...payload });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
