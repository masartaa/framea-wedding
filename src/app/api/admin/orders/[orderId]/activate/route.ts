import { NextResponse, type NextRequest } from "next/server";
import { requireSuperAdminSession } from "@/lib/auth";
import { fulfillPaidOrder, listOrdersWithSummary } from "@/lib/orders";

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
    const fulfilled = await fulfillPaidOrder(cleaned, {
      paymentType: "manual_admin",
    });
    if (!fulfilled) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan." },
        { status: 404, headers: { "Cache-Control": "no-store" } }
      );
    }

    const updatedList = await listOrdersWithSummary();
    return NextResponse.json(
      {
        ok: true,
        order: fulfilled,
        ...updatedList,
      },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal aktivasi manual.";
    console.error(`Gagal aktivasi manual order ${cleaned}: ${message}`);
    return NextResponse.json(
      { error: "Gagal mengaktifkan undangan secara manual." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
