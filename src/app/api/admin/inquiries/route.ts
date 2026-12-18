import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth";
import { getAdminDashboardData } from "@/lib/adminStore";
import { getPool } from "@/lib/db";

const ALLOWED_TABLES = new Set([
  "reservations",
  "contact_messages",
  "catering_inquiries",
  "function_centre_inquiries",
  "franchise_applications",
]);

export async function GET() {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await getAdminDashboardData();
  return NextResponse.json(data);
}

export async function PATCH(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as { table?: string; id?: number; status?: string };
    if (!body.table || !ALLOWED_TABLES.has(body.table) || !body.id || !body.status) {
      return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
    }
    const pool = getPool();
    if (!pool) {
      return NextResponse.json({ error: "MySQL not configured." }, { status: 400 });
    }
    await pool.query(`UPDATE \`${body.table}\` SET status = ? WHERE id = ?`, [
      body.status,
      body.id,
    ]);
    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
