import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { requireSuperAdminSession } from "@/lib/auth";
import { MAX_IMAGE_BYTES } from "@/lib/media-utils";
import {
  getFriendlyStorageError,
  isMediaStorageConfigured,
  uploadMediaObject,
} from "@/lib/storage";

const assetKindSchema = z.enum(["ornament", "background", "object"]);

const MIME_TO_EXT: Record<string, string> = {
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

function hasValidThemeAssetSignature(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) {
    return false;
  }

  if (mime === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }

  if (mime === "image/webp") {
    return (
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50
    );
  }

  if (mime === "image/gif") {
    return (
      bytes[0] === 0x47 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x38 &&
      (bytes[4] === 0x37 || bytes[4] === 0x39) &&
      bytes[5] === 0x61
    );
  }

  return false;
}

export async function POST(request: NextRequest) {
  const session = await requireSuperAdminSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Akses khusus Super Admin." },
      { status: 403 }
    );
  }

  if (!isMediaStorageConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Penyimpanan media (Vercel Blob / R2) belum dikonfigurasi di server.",
      },
      { status: 503 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Format unggahan tidak valid." },
      { status: 400 }
    );
  }

  const parsedKind = assetKindSchema.safeParse(formData.get("kind"));
  if (!parsedKind.success) {
    return NextResponse.json(
      { ok: false, error: "Jenis asset harus ornament, background, atau object." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { ok: false, error: "Berkas gambar belum dipilih." },
      { status: 400 }
    );
  }

  const ext = MIME_TO_EXT[file.type];
  if (!ext) {
    return NextResponse.json(
      {
        ok: false,
        error: "Format asset hanya mendukung PNG, WebP (termasuk animasi), atau GIF.",
      },
      { status: 400 }
    );
  }

  if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
    return NextResponse.json(
      { ok: false, error: "Ukuran asset maksimal 2 MB." },
      { status: 400 }
    );
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!hasValidThemeAssetSignature(buffer, file.type)) {
    return NextResponse.json(
      { ok: false, error: "Isi berkas tidak sesuai dengan format gambar yang dipilih." },
      { status: 400 }
    );
  }

  try {
    const pathname = `themes/${parsedKind.data}/${Date.now()}.${ext}`;
    const uploaded = await uploadMediaObject({
      pathname,
      body: buffer,
      contentType: file.type,
    });

    return NextResponse.json(
      {
        ok: true,
        url: uploaded.url,
        kind: parsedKind.data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Gagal mengunggah asset tema:", error);
    return NextResponse.json(
      { ok: false, error: getFriendlyStorageError(error) },
      { status: 500 }
    );
  }
}
