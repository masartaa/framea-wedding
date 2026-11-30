import { NextResponse } from "next/server";
import { requireSuperAdminSession } from "@/lib/auth";
import { listOrdersWithSummary } from "@/lib/orders";

export async function GET() {
  const auth = await requireSuperAdminSession();
  if (!auth.ok) {
    return auth.response;
  }

  const data = await listOrdersWithSummary();
  return NextResponse.json(data, {
    status: 200,
    headers: { "Cache-Control": "no-store" },
  });
}
