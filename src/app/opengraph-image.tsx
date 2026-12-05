import { ImageResponse } from "next/og";
import { getPlatformPricingView } from "@/lib/platform-settings";

export const alt =
  "Framea Wedding Invitation - Undangan Pernikahan Digital";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function OpenGraphImage() {
  const pricing = await getPlatformPricingView();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          backgroundColor: "#141312",
          color: "#F5F0E6",
          padding: "56px",
          fontFamily: "Georgia, serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            border: "2px solid rgba(214, 181, 117, 0.34)",
            borderRadius: "28px",
            padding: "48px 56px",
            backgroundColor: "#1E1C1A",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
              <div
                style={{
                  width: "56px",
                  height: "56px",
                  borderRadius: "14px",
                  backgroundColor: "#141312",
                  border: "1px solid rgba(214, 181, 117, 0.45)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <svg
                  width="42"
                  height="42"
                  viewBox="0 0 64 64"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <circle
                    cx="25"
                    cy="34"
                    r="13"
                    fill="none"
                    stroke="#F5F0E6"
                    strokeWidth="4"
                  />
                  <circle
                    cx="39"
                    cy="34"
                    r="13"
                    fill="none"
                    stroke="#D6B575"
                    strokeWidth="4"
                  />
                </svg>
              </div>
              <div style={{ display: "flex", flexDirection: "column" }}>
                <span
                  style={{
                    fontSize: "28px",
                    fontWeight: 700,
                    color: "#F5F0E6",
                  }}
                >
                  Framea Wedding Invitation
                </span>
                <span
                  style={{
                    fontSize: "18px",
                    color: "#E3C88F",
                    fontFamily: "sans-serif",
                  }}
                >
                  frameainvitation.my.id
                </span>
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                backgroundColor: "#D6B575",
                borderRadius: "14px",
                padding: "12px 22px",
                fontFamily: "sans-serif",
                fontSize: "20px",
                fontWeight: 700,
                color: "#141312",
              }}
            >
              Promo {pricing.promoFormatted}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: "18px",
              maxWidth: "880px",
            }}
          >
            <div
              style={{
                fontSize: "54px",
                lineHeight: 1.12,
                fontWeight: 700,
                color: "#F5F0E6",
              }}
            >
              Undangan pernikahan digital yang rapi dibuka dari WhatsApp.
            </div>
            <div
              style={{
                fontSize: "24px",
                lineHeight: 1.45,
                color: "#CEC6B8",
                fontFamily: "sans-serif",
              }}
            >
              10 template siap pakai, tautan nama tamu personal, rangkaian acara
              dengan Google Maps, RSVP, ucapan, dan panel edit mandiri.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(214, 181, 117, 0.24)",
              paddingTop: "22px",
              fontFamily: "sans-serif",
              fontSize: "20px",
              color: "#CEC6B8",
            }}
          >
            <span>Lihat contoh langsung di /contoh</span>
            <span style={{ color: "#E3C88F", fontWeight: 600 }}>
              {pricing.hasDiscount
                ? `${pricing.discountPercentLabel} · Normal ${pricing.originalFormatted} (hemat ${pricing.savingsFormatted})`
                : `Harga paket ${pricing.promoFormatted}`}
            </span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
