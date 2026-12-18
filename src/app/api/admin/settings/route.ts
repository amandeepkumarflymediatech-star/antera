import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import {
  getBusinessSettings,
  saveBusinessSettings,
  type BusinessSettings,
} from "@/lib/adminDynamicStore";

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  return NextResponse.json({ settings: await getBusinessSettings() });
}

export async function PUT(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as BusinessSettings;
    const saved = await saveBusinessSettings(body);
    revalidatePath("/", "layout");
    return NextResponse.json({ success: true, settings: saved });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
