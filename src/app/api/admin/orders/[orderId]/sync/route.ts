import { NextResponse, type NextRequest } from "next/server";
import { requireSuperAdminSession } from "@/lib/auth";
import { listOrdersWithSummary, syncOrderWithMidtrans } from "@/lib/orders";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const auth = await requireSuperAdminSession();
  if (!auth.ok) {
    return auth.response;
  }

  const { orderId } = await context.params;
  const cleaned = orderId.trim();
  if (!cleaned) {
    return NextResponse.json(
      { error: "ID pesanan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const synced = await syncOrderWithMidtrans(cleaned);
    if (!synced) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const updatedList = await listOrdersWithSummary();
    return NextResponse.json(
      {
        ok: true,
        order: synced,
        ...updatedList,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal sinkronisasi status.";
    console.error(`Gagal sinkronisasi Midtrans ${cleaned}: ${message}`);
    return NextResponse.json(
      { error: "Gagal mengecek status ke Midtrans." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
