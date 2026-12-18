import { NextResponse } from "next/server";
import { getPool, isMysqlConfigured } from "@/lib/db";

export async function GET() {
  if (!isMysqlConfigured()) {
    return NextResponse.json({
      ok: true,
      mysql: "not_configured",
      message: "Set MYSQL_HOST or DATABASE_URL in .env.local to connect MySQL.",
    });
  }

  const pool = getPool();
  if (!pool) {
    return NextResponse.json({ ok: false, mysql: "error" }, { status: 500 });
  }

  try {
    await pool.query("SELECT 1");
    return NextResponse.json({ ok: true, mysql: "connected" });
  } catch (err) {
    return NextResponse.json(
      { ok: false, mysql: "error", error: (err as Error).message },
      { status: 500 }
    );
  }
}
