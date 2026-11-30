import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import {
  mapMidtransStatusToOrderStatus,
  verifyMidtransSignature,
} from "@/lib/midtrans";
import {
  fulfillPaidOrder,
  getOrderByOrderId,
  updateNonPaidOrderStatus,
} from "@/lib/orders";

const midtransWebhookSchema = z.object({
  order_id: z.string().min(1).max(64),
  status_code: z.string().min(1).max(10),
  gross_amount: z.string().min(1).max(30),
  signature_key: z.string().min(1).max(200),
  transaction_status: z.string().min(1).max(40),
  fraud_status: z.string().max(40).optional(),
  payment_type: z.string().max(40).optional(),
  transaction_id: z.string().max(120).optional(),
});

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Payload webhook tidak valid." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const parsed = midtransWebhookSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Field webhook tidak lengkap." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const data = parsed.data;
  const isSignatureValid = verifyMidtransSignature({
    orderId: data.order_id,
    statusCode: data.status_code,
    grossAmount: data.gross_amount,
    signatureKey: data.signature_key,
  });

  if (!isSignatureValid) {
    return NextResponse.json(
      { error: "Signature tidak valid." },
      { status: 403, headers: { "Cache-Control": "no-store" } }
    );
  }

  try {
    const order = await getOrderByOrderId(data.order_id);
    if (!order) {
      return NextResponse.json(
        { ok: true, ignored: true },
        { status: 200, headers: { "Cache-Control": "no-store" } }
      );
    }

    const numericGross = Math.round(Number.parseFloat(data.gross_amount));
    if (
      !Number.isFinite(numericGross) ||
      numericGross !== order.finalAmount
    ) {
      console.error(
        `Ketidaksesuaian nominal webhook untuk ${data.order_id}: expected=${order.finalAmount}, got=${data.gross_amount}`
      );
      return NextResponse.json(
        { error: "Nominal pembayaran tidak sesuai." },
        { status: 400, headers: { "Cache-Control": "no-store" } }
      );
    }

    const mappedStatus = mapMidtransStatusToOrderStatus(
      data.transaction_status,
      data.fraud_status
    );

    if (mappedStatus === "paid") {
      await fulfillPaidOrder(order.orderId, {
        paymentType: data.payment_type ?? null,
        midtransTransactionId: data.transaction_id ?? null,
      });
    } else {
      await updateNonPaidOrderStatus(order.orderId, mappedStatus, {
        paymentType: data.payment_type ?? null,
        midtransTransactionId: data.transaction_id ?? null,
      });
    }

    return NextResponse.json(
      { ok: true },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Gagal memproses webhook.";
    console.error(`Error webhook Midtrans ${data.order_id}: ${message}`);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses notifikasi." },
      { status: 500, headers: { "Cache-Control": "no-store" } }
    );
  }
}
