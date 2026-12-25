import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { isManagedMediaUrl } from "@/lib/media-utils";

const AUDIO_EXT_REGEX = /\.(?:mp3|m4a|ogg)$/i;
const BYTE_RANGE_REGEX = /^bytes=\d*-\d*$/;
const UPSTREAM_TIMEOUT_MS = 20_000;

const urlQuerySchema = z.string().trim().min(1).max(2048);

function isAllowedAudioMediaUrl(rawUrl: string): boolean {
  if (!isManagedMediaUrl(rawUrl)) {
    return false;
  }
  try {
    const parsed = new URL(rawUrl);
    return AUDIO_EXT_REGEX.test(parsed.pathname);
  } catch {
    return false;
  }
}

export async function GET(request: NextRequest) {
  const parsedUrl = urlQuerySchema.safeParse(
    request.nextUrl.searchParams.get("url") ?? ""
  );
  if (!parsedUrl.success || !isAllowedAudioMediaUrl(parsedUrl.data)) {
    return NextResponse.json(
      { error: "URL audio tidak valid atau tidak diizinkan." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  const targetUrl = parsedUrl.data;
  const upstreamHeaders: Record<string, string> = {};
  const rangeHeader = request.headers.get("range")?.trim();
  if (rangeHeader && BYTE_RANGE_REGEX.test(rangeHeader)) {
    upstreamHeaders.Range = rangeHeader;
  }

  let upstream: Response;
  try {
    upstream = await fetch(targetUrl, {
      method: "GET",
      headers: upstreamHeaders,
      redirect: "manual",
      signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
    });
  } catch {
    return NextResponse.json(
      { error: "Gagal mengambil berkas audio." },
      { status: 502, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (upstream.status !== 200 && upstream.status !== 206 && upstream.status !== 416) {
    return NextResponse.json(
      { error: "Berkas audio tidak tersedia." },
      {
        status: upstream.status === 404 ? 404 : 502,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const contentType = upstream.headers.get("content-type")?.trim().toLowerCase() ?? "";
  if (upstream.status !== 416 && !contentType.startsWith("audio/")) {
    return NextResponse.json(
      { error: "Tipe berkas bukan audio yang valid." },
      { status: 415, headers: { "Cache-Control": "no-store" } }
    );
  }

  const responseHeaders = new Headers();
  if (contentType) {
    responseHeaders.set("Content-Type", contentType);
  }
  responseHeaders.set("Accept-Ranges", "bytes");
  responseHeaders.set("Cache-Control", "public, max-age=31536000, immutable");
  responseHeaders.set("X-Content-Type-Options", "nosniff");

  for (const headerName of [
    "content-length",
    "content-range",
    "etag",
    "last-modified",
  ]) {
    const value = upstream.headers.get(headerName);
    if (value) {
      responseHeaders.set(headerName, value);
    }
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers: responseHeaders,
  });
}
