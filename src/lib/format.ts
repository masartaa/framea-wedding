import type { CSSProperties } from "react";
import type { EventItem, SiteConfig } from "@/lib/config-schema";
import {
  BODY_FONT_CSS_MAP,
  HEADING_FONT_CSS_MAP,
} from "@/lib/font-variables";

export function getInvitationEvents(config: SiteConfig): EventItem[] {
  if (Array.isArray(config.events) && config.events.length > 0) {
    return config.events;
  }

  return [
    {
      id: "acara-utama",
      title: config.general.eventTitle,
      date: config.general.eventDate,
      timeStart: config.general.eventTimeStart,
      timeEnd: config.general.eventTimeEnd,
      timezone: config.general.eventTimezone,
      venueName: config.general.venueName,
      venueAddress: config.general.venueAddress,
      mapsUrl: config.general.mapsUrl,
      isPrimary: true,
    },
  ];
}

export const DEFAULT_GUEST_LABEL = "Bapak/Ibu/Saudara/i";
export const MAX_GUEST_NAME_LENGTH = 60;

export function sanitizeGuestName(raw: string | null | undefined): string {
  if (!raw) {
    return DEFAULT_GUEST_LABEL;
  }

  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_GUEST_NAME_LENGTH)
    .trim();

  return cleaned.length > 0 ? cleaned : DEFAULT_GUEST_LABEL;
}

const LOWERCASE_NAME_CONNECTORS = new Set([
  "dan",
  "di",
  "ke",
  "dari",
  "bin",
  "binti",
  "yang",
  "atau",
]);

const UPPERCASE_NAME_ABBREVIATIONS = new Set([
  "PT",
  "CV",
  "UD",
  "TNI",
  "POLRI",
  "RI",
  "RS",
  "RSUD",
  "SD",
  "TK",
  "SMP",
  "SMA",
  "SMK",
  "RT",
  "RW",
]);

function capitalizeAlphaRun(segment: string): string {
  if (!segment) {
    return segment;
  }
  const lower = segment.toLowerCase();
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function formatNameWord(word: string, isFirstWord: boolean): string {
  if (!word) {
    return word;
  }

  // Pisahkan tanda baca pembuka/penutup seperti "(keluarga)" atau "santoso,"
  const match = word.match(/^([^A-Za-zÀ-ÖØ-öø-ÿ]*)([A-Za-zÀ-ÖØ-öø-ÿ0-9./'-]+)([^A-Za-zÀ-ÖØ-öø-ÿ]*)$/);
  if (!match) {
    return word;
  }

  const [, prefix, core, suffix] = match;
  const lowerCore = core.toLowerCase();

  if (lowerCore === "saudara/i") {
    return `${prefix}Saudara/i${suffix}`;
  }
  if (lowerCore === "bapak/ibu/saudara/i") {
    return `${prefix}Bapak/Ibu/Saudara/i${suffix}`;
  }

  // Format segmen dipisahkan "/" (mis. "bapak/ibu", "saudara/i")
  if (core.includes("/")) {
    const formattedSlash = core
      .split("/")
      .map((part, idx, arr) => {
        const lowerPart = part.toLowerCase();
        if (lowerPart === "i" && idx > 0 && arr[idx - 1]?.toLowerCase() === "saudara") {
          return "i";
        }
        return formatNameWord(part, isFirstWord && idx === 0);
      })
      .join("/");
    return `${prefix}${formattedSlash}${suffix}`;
  }

  // Format gelar/singkatan bertitik seperti "S.Kom.", "S.H.", "M.Pd.", "Dr.", "H.", "Hj."
  if (core.includes(".")) {
    const formattedDot = core
      .split(".")
      .map((part) => {
        if (!part) {
          return "";
        }
        const upperPart = part.toUpperCase();
        if (UPPERCASE_NAME_ABBREVIATIONS.has(upperPart)) {
          return upperPart;
        }
        return capitalizeAlphaRun(part);
      })
      .join(".");
    return `${prefix}${formattedDot}${suffix}`;
  }

  if (!isFirstWord && LOWERCASE_NAME_CONNECTORS.has(lowerCore)) {
    return `${prefix}${lowerCore}${suffix}`;
  }

  const upperCore = core.toUpperCase();
  if (UPPERCASE_NAME_ABBREVIATIONS.has(upperCore)) {
    return `${prefix}${upperCore}${suffix}`;
  }

  // Format kata berhubung tanda hubung seperti "al-farizi" -> "Al-Farizi"
  if (core.includes("-")) {
    const formattedHyphen = core
      .split("-")
      .map((part) => capitalizeAlphaRun(part))
      .join("-");
    return `${prefix}${formattedHyphen}${suffix}`;
  }

  return `${prefix}${capitalizeAlphaRun(core)}${suffix}`;
}

export function formatGuestNameTitleCase(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    return DEFAULT_GUEST_LABEL;
  }

  return trimmed
    .split(/\s+/)
    .map((word, index) => formatNameWord(word, index === 0))
    .join(" ");
}

export function formatEventDateFull(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) {
    return isoDate;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatEventDateShort(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) {
    return isoDate;
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function getEventTargetTimestamp(
  isoDate: string,
  timeStart: string,
  timezone: string
): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) {
    return Date.now();
  }

  const timeMatch = timeStart.match(/(\d{1,2})[.:](\d{2})/);
  const hours = timeMatch ? Math.min(23, Number(timeMatch[1])) : 9;
  const minutes = timeMatch ? Math.min(59, Number(timeMatch[2])) : 0;

  const tzUpper = timezone.trim().toUpperCase();
  const offsetHours = tzUpper === "WIT" ? 9 : tzUpper === "WITA" ? 8 : 7;

  return Date.UTC(year, month - 1, day, hours - offsetHours, minutes, 0);
}

export function getInitials(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) {
    return "F";
  }
  return words[0].charAt(0).toUpperCase();
}

export function createThemeVariables(
  theme: SiteConfig["theme"]
): CSSProperties {
  return {
    "--color-primary": theme.colors.primary,
    "--color-secondary": theme.colors.secondary,
    "--color-background": theme.colors.background,
    "--color-text": theme.colors.text,
    "--color-accent": theme.colors.accent,
    "--font-heading": HEADING_FONT_CSS_MAP[theme.fonts.heading],
    "--font-body": BODY_FONT_CSS_MAP[theme.fonts.body],
  } as CSSProperties;
}

export function isSafeExternalUrl(url: string): boolean {
  if (!url || url.length > 2048) {
    return false;
  }
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function normalizeInstagramHandle(raw: string): string {
  let value = raw.trim();
  if (!value) {
    return "";
  }

  value = value.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "");
  value = value.replace(/^(www\.)?instagram\.com\//i, "");
  value = value.split(/[/?#]/)[0] ?? "";
  value = value.replace(/^@+/, "").trim();

  if (!/^[A-Za-z0-9._]{1,30}$/.test(value)) {
    return "";
  }

  return value;
}

function parseClockTime(raw: string): { hours: number; minutes: number } | null {
  const match = raw.match(/(\d{1,2})[.:](\d{2})/);
  if (!match) {
    return null;
  }
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (
    !Number.isFinite(hours) ||
    !Number.isFinite(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return null;
  }
  return { hours, minutes };
}

function formatUtcCalendarStamp(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/\r\n|\r|\n/g, "\\n")
    .replace(/,/g, "\\,")
    .replace(/;/g, "\\;");
}

function getEventUtcRange(
  event: EventItem
): { startUtc: Date; endUtc: Date } | null {
  const [year, month, day] = event.date.split("-").map(Number);
  if (!year || !month || !day) {
    return null;
  }

  const startClock = parseClockTime(event.timeStart) ?? {
    hours: 9,
    minutes: 0,
  };
  const endClock = parseClockTime(event.timeEnd);

  const tzUpper = event.timezone.trim().toUpperCase();
  const offsetHours = tzUpper === "WIT" ? 9 : tzUpper === "WITA" ? 8 : 7;

  const startMs = Date.UTC(
    year,
    month - 1,
    day,
    startClock.hours - offsetHours,
    startClock.minutes,
    0
  );

  let endMs = endClock
    ? Date.UTC(
        year,
        month - 1,
        day,
        endClock.hours - offsetHours,
        endClock.minutes,
        0
      )
    : startMs + 2 * 60 * 60 * 1000;

  if (endMs <= startMs) {
    endMs = endClock
      ? endMs + 24 * 60 * 60 * 1000
      : startMs + 2 * 60 * 60 * 1000;
  }

  return {
    startUtc: new Date(startMs),
    endUtc: new Date(endMs),
  };
}

export function buildGoogleCalendarUrl(
  event: EventItem,
  coupleTitle: string
): string | null {
  const range = getEventUtcRange(event);
  if (!range) {
    return null;
  }

  const title = `${event.title} — Pernikahan ${coupleTitle}`;
  const location = [event.venueName.trim(), event.venueAddress.trim()]
    .filter(Boolean)
    .join(", ");
  const mapsUrl = event.mapsUrl.trim();
  const detailLines = [
    `Undangan Pernikahan ${coupleTitle}`,
    `${event.title}: ${event.timeStart}–${event.timeEnd} ${event.timezone}`,
    location ? `Lokasi: ${location}` : "",
    isSafeExternalUrl(mapsUrl) ? `Peta: ${mapsUrl}` : "",
  ].filter(Boolean);

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${formatUtcCalendarStamp(range.startUtc)}/${formatUtcCalendarStamp(range.endUtc)}`,
    details: detailLines.join("\n"),
    location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildEventIcsContent(
  event: EventItem,
  coupleTitle: string
): string | null {
  const range = getEventUtcRange(event);
  if (!range) {
    return null;
  }

  const summary = `${event.title} — Pernikahan ${coupleTitle}`;
  const location = [event.venueName.trim(), event.venueAddress.trim()]
    .filter(Boolean)
    .join(", ");
  const mapsUrl = event.mapsUrl.trim();
  const description = [
    `Undangan Pernikahan ${coupleTitle}`,
    `${event.title}: ${event.timeStart}–${event.timeEnd} ${event.timezone}`,
    isSafeExternalUrl(mapsUrl) ? `Peta: ${mapsUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const safeUid = `${event.id.replace(/[^a-zA-Z0-9_-]/g, "") || "acara"}-${event.date}@frameainvitation.my.id`;

  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Framea Wedding Invitation//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${safeUid}`,
    `DTSTAMP:${formatUtcCalendarStamp(new Date())}`,
    `DTSTART:${formatUtcCalendarStamp(range.startUtc)}`,
    `DTEND:${formatUtcCalendarStamp(range.endUtc)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    `LOCATION:${escapeIcsText(location)}`,
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}

function escapeCsvCell(raw: string | number | null | undefined): string {
  const str = raw == null ? "" : String(raw);
  // Netralkan prefix formula spreadsheet agar nama/ucapan tamu tidak dieksekusi di Excel
  const safe = /^[=+\-@\t\r]/.test(str) ? `'${str}` : str;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function buildCsvContent(
  headers: ReadonlyArray<string>,
  rows: ReadonlyArray<ReadonlyArray<string | number | null | undefined>>
): string {
  const lines = [
    headers.map(escapeCsvCell).join(","),
    ...rows.map((row) => row.map(escapeCsvCell).join(",")),
  ];
  return `\uFEFF${lines.join("\r\n")}\r\n`;
}

export function downloadCsvFile(
  filename: string,
  headers: ReadonlyArray<string>,
  rows: ReadonlyArray<ReadonlyArray<string | number | null | undefined>>
): void {
  const csv = buildCsvContent(headers, rows);
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
