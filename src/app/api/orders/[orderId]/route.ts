import { NextResponse, type NextRequest } from "next/server";
import {
  syncOrderWithMidtrans,
  toPublicOrderStatusView,
} from "@/lib/orders";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ orderId: string }> }
) {
  const { orderId } = await context.params;
  const cleaned = orderId.trim();
  if (!cleaned || cleaned.length > 64) {
    return NextResponse.json(
      { error: "ID pesanan tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const order = await syncOrderWithMidtrans(cleaned);
    if (!order) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    return NextResponse.json(
      { order: toPublicOrderStatusView(order) },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal memuat status pesanan.";
    console.error(`Gagal memeriksa status order ${cleaned}: ${message}`);
    return NextResponse.json(
      { error: "Gagal memuat status pesanan." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
