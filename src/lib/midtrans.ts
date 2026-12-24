import { createHash, timingSafeEqual } from "node:crypto";

export interface MidtransSnapRequest {
  orderId: string;
  grossAmount: number;
  itemName: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  finishUrl: string;
  paymentChannelMode: "all" | "qris_ewallet";
  expiryMinutes?: number;
}

export interface MidtransSnapResponse {
  token: string;
  redirectUrl: string;
}

export interface MidtransStatusResponse {
  orderId: string;
  transactionId: string | null;
  transactionStatus: string;
  fraudStatus: string | null;
  paymentType: string | null;
  grossAmount: string;
  statusCode: string;
}

export function isMidtransProduction(): boolean {
  return process.env.MIDTRANS_IS_PRODUCTION?.trim().toLowerCase() === "true";
}

export function isMidtransConfigured(): boolean {
  return Boolean(process.env.MIDTRANS_SERVER_KEY?.trim());
}

function getMidtransServerKey(): string {
  const key = process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!key) {
    throw new Error(
      "MIDTRANS_SERVER_KEY belum dikonfigurasi di variabel lingkungan server."
    );
  }
  return key;
}

function getMidtransAuthHeader(): string {
  const serverKey = getMidtransServerKey();
  const encoded = Buffer.from(`${serverKey}:`, "utf8").toString("base64");
  return `Basic ${encoded}`;
}

function getSnapApiBaseUrl(): string {
  return isMidtransProduction()
    ? "https://app.midtrans.com"
    : "https://app.sandbox.midtrans.com";
}

function getCoreApiBaseUrl(): string {
  return isMidtransProduction()
    ? "https://api.midtrans.com"
    : "https://api.sandbox.midtrans.com";
}

export async function createSnapTransaction(
  input: MidtransSnapRequest
): Promise<MidtransSnapResponse> {
  const payload: Record<string, unknown> = {
    transaction_details: {
      order_id: input.orderId,
      gross_amount: input.grossAmount,
    },
    item_details: [
      {
        id: "framea-wedding-package",
        price: input.grossAmount,
        quantity: 1,
        name: input.itemName.slice(0, 50),
      },
    ],
    customer_details: {
      first_name: input.customerName.slice(0, 50),
      email: input.customerEmail,
      phone: input.customerPhone,
    },
    callbacks: {
      finish: input.finishUrl,
    },
    expiry: {
      unit: "minutes",
      duration: input.expiryMinutes ?? 60,
    },
  };

  if (input.paymentChannelMode === "qris_ewallet") {
    payload.enabled_payments = ["other_qris", "gopay", "shopeepay"];
  }

  const response = await fetch(
    `${getSnapApiBaseUrl()}/snap/v1/transactions`,
    {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: getMidtransAuthHeader(),
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    }
  );

  const data = (await response.json().catch(() => null)) as {
    token?: unknown;
    redirect_url?: unknown;
    error_messages?: unknown;
  } | null;

  if (
    !response.ok ||
    !data ||
    typeof data.token !== "string" ||
    typeof data.redirect_url !== "string"
  ) {
    const errors = Array.isArray(data?.error_messages)
      ? data.error_messages.filter((item): item is string => typeof item === "string")
      : [];
    throw new Error(
      errors[0] ??
        `Gagal membuat sesi pembayaran Midtrans (HTTP ${response.status}).`
    );
  }

  return {
    token: data.token,
    redirectUrl: data.redirect_url,
  };
}

export async function fetchMidtransTransactionStatus(
  orderId: string
): Promise<MidtransStatusResponse | null> {
  if (!isMidtransConfigured()) {
    return null;
  }

  const response = await fetch(
    `${getCoreApiBaseUrl()}/v2/${encodeURIComponent(orderId)}/status`,
    {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: getMidtransAuthHeader(),
      },
      cache: "no-store",
    }
  );

  if (response.status === 404) {
    return null;
  }

  const data = (await response.json().catch(() => null)) as {
    order_id?: unknown;
    transaction_id?: unknown;
    transaction_status?: unknown;
    fraud_status?: unknown;
    payment_type?: unknown;
    gross_amount?: unknown;
    status_code?: unknown;
  } | null;

  if (
    !response.ok ||
    !data ||
    typeof data.transaction_status !== "string" ||
    typeof data.order_id !== "string"
  ) {
    return null;
  }

  return {
    orderId: data.order_id,
    transactionId:
      typeof data.transaction_id === "string" ? data.transaction_id : null,
    transactionStatus: data.transaction_status,
    fraudStatus:
      typeof data.fraud_status === "string" ? data.fraud_status : null,
    paymentType:
      typeof data.payment_type === "string" ? data.payment_type : null,
    grossAmount:
      typeof data.gross_amount === "string" ? data.gross_amount : "0",
    statusCode:
      typeof data.status_code === "string" ? data.status_code : "",
  };
}

export function verifyMidtransSignature(params: {
  orderId: string;
  statusCode: string;
  grossAmount: string;
  signatureKey: string;
}): boolean {
  const signingKey =
    process.env.MIDTRANS_SIGNATURE_SECRET_KEY?.trim() ||
    process.env.MIDTRANS_SERVER_KEY?.trim();
  if (!signingKey) {
    return false;
  }

  const expectedHex = createHash("sha512")
    .update(
      `${params.orderId}${params.statusCode}${params.grossAmount}${signingKey}`,
      "utf8"
    )
    .digest("hex");

  const incoming = params.signatureKey.trim().toLowerCase();
  if (incoming.length !== expectedHex.length) {
    return false;
  }

  try {
    return timingSafeEqual(
      Buffer.from(expectedHex, "utf8"),
      Buffer.from(incoming, "utf8")
    );
  } catch {
    return false;
  }
}

export type MappedOrderStatus = "paid" | "pending" | "expired" | "failed";

export function mapMidtransStatusToOrderStatus(
  transactionStatus: string,
  fraudStatus?: string | null
): MappedOrderStatus {
  const normalized = transactionStatus.trim().toLowerCase();
  const normalizedFraud = (fraudStatus ?? "").trim().toLowerCase();

  if (normalized === "settlement") {
    return "paid";
  }

  if (normalized === "capture") {
    if (!normalizedFraud || normalizedFraud === "accept") {
      return "paid";
    }
    if (normalizedFraud === "challenge") {
      return "pending";
    }
    return "failed";
  }

  if (normalized === "pending") {
    return "pending";
  }

  if (normalized === "expire") {
    return "expired";
  }

  return "failed";
}
