import { NextRequest, NextResponse } from "next/server";
import { runTriagePipeline } from "@/lib/pipeline";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null);
  const leadId = body?.leadId;

  if (typeof leadId !== "string") {
    return NextResponse.json({ error: "leadId is required" }, { status: 400 });
  }

  const result = runTriagePipeline(leadId);
  if (!result) {
    return NextResponse.json({ error: "Unknown leadId" }, { status: 404 });
  }

  return NextResponse.json(result);
}
