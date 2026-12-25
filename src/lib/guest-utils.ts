import {
  getInvitationEvents,
  syncPrimaryEventToGeneral,
  type EventItem,
  type SiteConfig,
} from "@/lib/config-schema";
import { formatEventDateFull, MAX_GUEST_NAME_LENGTH } from "@/lib/format";

export const MAX_GUEST_BATCH_SIZE = 500;
export const GUEST_CODE_REGEX = /^[a-z0-9]{6,24}$/;

export function normalizeGuestCode(raw: string | null | undefined): string {
  if (!raw) {
    return "";
  }
  const cleaned = raw.trim().toLowerCase();
  return GUEST_CODE_REGEX.test(cleaned) ? cleaned : "";
}

export function normalizeGuestName(raw: string): string {
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, MAX_GUEST_NAME_LENGTH)
    .trim();
}

export function createGuestSlug(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);

  return slug || "tamu";
}

export function parseGuestNamesInput(rawText: string): string[] {
  const lines = rawText.split(/\r?\n/);
  const seen = new Set<string>();
  const names: string[] = [];

  for (const line of lines) {
    const cleaned = normalizeGuestName(line);
    if (!cleaned) {
      continue;
    }

    const dedupeKey = createGuestSlug(cleaned);
    if (seen.has(dedupeKey)) {
      continue;
    }

    seen.add(dedupeKey);
    names.push(cleaned);

    if (names.length >= MAX_GUEST_BATCH_SIZE) {
      break;
    }
  }

  return names;
}

export function buildPersonalInvitationUrl(
  origin: string,
  guestCode: string,
  invitationSlug?: string
): string {
  const path = invitationSlug ? `/${encodeURIComponent(invitationSlug)}` : "/";
  try {
    const url = new URL(path, origin);
    url.searchParams.set("k", guestCode);
    return url.toString();
  } catch {
    return `${path}?k=${encodeURIComponent(guestCode)}`;
  }
}

export function resolveAllowedEventsForGuest(
  config: SiteConfig,
  allowedEventIds: string[] | null | undefined
): EventItem[] {
  const allEvents = getInvitationEvents(config);
  if (!Array.isArray(allowedEventIds) || allowedEventIds.length === 0) {
    return allEvents;
  }

  const allowedSet = new Set(allowedEventIds);
  const filtered = allEvents.filter((ev) => allowedSet.has(ev.id));
  // Fallback aman ke semua acara jika acara yang ditugaskan sudah terhapus
  return filtered.length > 0 ? filtered : allEvents;
}

export function scopeConfigForGuestEvents(
  config: SiteConfig,
  allowedEventIds: string[] | null | undefined
): SiteConfig {
  const allEvents = getInvitationEvents(config);
  const scopedEvents = resolveAllowedEventsForGuest(config, allowedEventIds);

  if (scopedEvents.length === allEvents.length) {
    return config;
  }

  const normalizedEvents = scopedEvents.map((ev, index) => ({
    ...ev,
    isPrimary: index === 0,
  }));

  return {
    ...config,
    events: normalizedEvents,
    general: syncPrimaryEventToGeneral(normalizedEvents, config.general),
  };
}

export function formatGuestEventLabel(
  config: SiteConfig,
  allowedEventIds: string[] | null | undefined
): string {
  const allEvents = getInvitationEvents(config);
  const scopedEvents = resolveAllowedEventsForGuest(config, allowedEventIds);

  if (scopedEvents.length === allEvents.length && allEvents.length > 1) {
    return "Semua Acara";
  }

  return scopedEvents.map((ev) => ev.title).join(" & ");
}

function formatEventsForWhatsApp(events: EventItem[]): string {
  return events
    .flatMap((eventItem, index) => {
      const fullDate = formatEventDateFull(eventItem.date);
      const timeRange = `${eventItem.timeStart}–${eventItem.timeEnd} ${eventItem.timezone}`;
      const lines = [
        ...(events.length > 1 ? [`*${eventItem.title}*`] : [`*${eventItem.title}*`]),
        `Hari/Tanggal: ${fullDate}`,
        `Waktu: ${timeRange}`,
        `Tempat: ${eventItem.venueName}`,
      ];
      return index < events.length - 1 ? [...lines, ""] : lines;
    })
    .join("\n");
}

export function createDefaultWhatsAppTemplate(config: SiteConfig): string {
  const coupleNames = `${config.couple.groom.nickname} & ${config.couple.bride.nickname}`;
  const events = getInvitationEvents(config);

  if (events.length > 1) {
    return [
      "Kepada Yth. {nama},",
      "",
      "Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri acara pernikahan kami:",
      "",
      `*${coupleNames}*`,
      "",
      "{acara}",
      "",
      "Informasi lengkap undangan dapat dibuka melalui tautan berikut:",
      "{tautan}",
      "",
      "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
      "",
      "Terima kasih.",
      coupleNames,
    ].join("\n");
  }

  const eventBlocks = formatEventsForWhatsApp(events);
  const introEventLabel = `acara ${config.general.eventTitle}`;

  return [
    "Kepada Yth. {nama},",
    "",
    `Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i untuk menghadiri ${introEventLabel} kami:`,
    "",
    `*${coupleNames}*`,
    "",
    eventBlocks,
    "",
    "Informasi lengkap undangan dapat dibuka melalui tautan berikut:",
    "{tautan}",
    "",
    "Merupakan suatu kehormatan dan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.",
    "",
    "Terima kasih.",
    coupleNames,
  ].join("\n");
}

export function renderWhatsAppMessage(
  template: string,
  guestName: string,
  personalUrl: string,
  scopedConfig?: SiteConfig
): string {
  let result = template
    .replaceAll("{nama}", guestName)
    .replaceAll("{tautan}", personalUrl);

  if (scopedConfig) {
    const events = getInvitationEvents(scopedConfig);
    const primary = events[0];
    const eventBlock = formatEventsForWhatsApp(events);
    const primaryDate = primary ? formatEventDateFull(primary.date) : "";
    const primaryVenue = primary?.venueName ?? "";

    result = result
      .replaceAll("{acara}", eventBlock)
      .replaceAll("{tanggal}", primaryDate)
      .replaceAll("{lokasi}", primaryVenue);
  }

  return result;
}
