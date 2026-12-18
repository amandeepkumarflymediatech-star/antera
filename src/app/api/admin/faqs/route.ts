import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdminApi } from "@/lib/auth";
import {
  createFaq,
  deleteFaq,
  getAllFaqsAdmin,
  getAllFaqSections,
  saveFaqSection,
  updateFaq,
  type FaqSectionConfig,
} from "@/lib/faqStore";

function revalidateFaqRoutes() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/catering");
  revalidatePath("/function-centre");
  revalidatePath("/franchise");
  revalidatePath("/menu");
  revalidatePath("/contact");
  revalidatePath("/reservation");
  revalidatePath("/gallery");
  revalidatePath("/blog");
}

export async function GET(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const pageKey = searchParams.get("pageKey") || undefined;
  const [faqs, sections] = await Promise.all([getAllFaqsAdmin(pageKey), getAllFaqSections()]);
  return NextResponse.json({ faqs, sections });
}

export async function POST(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      pageKey?: string;
      question?: string;
      answer?: string;
      sortOrder?: number;
      isActive?: boolean;
    };
    const created = await createFaq({
      pageKey: body.pageKey || "home",
      question: body.question || "",
      answer: body.answer || "",
      sortOrder: body.sortOrder ?? 0,
      isActive: body.isActive !== false,
    });
    revalidateFaqRoutes();
    const [faqs, sections] = await Promise.all([getAllFaqsAdmin(), getAllFaqSections()]);
    return NextResponse.json({ success: true, faq: created, faqs, sections }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = (await request.json()) as {
      kind?: "section" | "faq";
      section?: FaqSectionConfig;
      id?: string | number;
      pageKey?: string;
      question?: string;
      answer?: string;
      sortOrder?: number;
      isActive?: boolean;
    };

    if (body.kind === "section" && body.section) {
      const sections = await saveFaqSection(body.section);
      revalidateFaqRoutes();
      const faqs = await getAllFaqsAdmin();
      return NextResponse.json({ success: true, sections, faqs });
    }

    if (body.id === undefined || body.id === null || body.id === "") {
      return NextResponse.json({ error: "FAQ ID is required." }, { status: 400 });
    }
    const updated = await updateFaq(body.id, {
      pageKey: body.pageKey || "home",
      question: body.question || "",
      answer: body.answer || "",
      sortOrder: body.sortOrder ?? 0,
      isActive: body.isActive !== false,
    });
    revalidateFaqRoutes();
    const [faqs, sections] = await Promise.all([getAllFaqsAdmin(), getAllFaqSections()]);
    return NextResponse.json({ success: true, faq: updated, faqs, sections });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  const session = await requireAdminApi();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing FAQ id" }, { status: 400 });

  await deleteFaq(id);
  revalidateFaqRoutes();
  const [faqs, sections] = await Promise.all([getAllFaqsAdmin(), getAllFaqSections()]);
  return NextResponse.json({ success: true, faqs, sections });
}
