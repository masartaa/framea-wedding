import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import type { SiteConfig } from "../lib/config-schema.ts";

export const mediaKindEnum = pgEnum("media_kind", [
  "hero",
  "mempelai",
  "galeri",
  "musik",
]);

export const invitations = pgTable("invitations", {
  id: serial("id").primaryKey(),
  slug: varchar("slug", { length: 80 }).notNull().unique(),
  label: varchar("label", { length: 120 }).notNull(),
  passwordHash: text("password_hash"),
  data: jsonb("data").$type<SiteConfig>().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

// Dipertahankan sementara demi migrasi non-destruktif dari Versi 1 ke Versi 2
export const siteConfig = pgTable("site_config", {
  id: integer("id").primaryKey(),
  data: jsonb("data").$type<SiteConfig>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const guests = pgTable(
  "guests",
  {
    id: serial("id").primaryKey(),
    invitationId: integer("invitation_id").references(() => invitations.id, {
      onDelete: "cascade",
    }),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 140 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("guests_invitation_slug_idx").on(
      table.invitationId,
      table.slug
    ),
  ]
);

export const wishes = pgTable(
  "wishes",
  {
    id: serial("id").primaryKey(),
    invitationId: integer("invitation_id").references(() => invitations.id, {
      onDelete: "cascade",
    }),
    name: varchar("name", { length: 50 }).notNull(),
    message: varchar("message", { length: 300 }).notNull(),
    isHidden: boolean("is_hidden").default(false).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("wishes_invitation_created_idx").on(
      table.invitationId,
      table.createdAt
    ),
  ]
);

export const media = pgTable(
  "media",
  {
    id: serial("id").primaryKey(),
    invitationId: integer("invitation_id").references(() => invitations.id, {
      onDelete: "cascade",
    }),
    kind: mediaKindEnum("kind").notNull(),
    url: text("url").notNull(),
    sortOrder: integer("sort_order").default(0).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("media_invitation_idx").on(table.invitationId)]
);

export const rsvps = pgTable(
  "rsvps",
  {
    id: serial("id").primaryKey(),
    invitationId: integer("invitation_id").references(() => invitations.id, {
      onDelete: "cascade",
    }),
    name: varchar("name", { length: 60 }).notNull(),
    attendance: varchar("attendance", { length: 20 }).notNull(),
    guestCount: integer("guest_count").default(1).notNull(),
    note: varchar("note", { length: 200 }).default("").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("rsvps_invitation_created_idx").on(
      table.invitationId,
      table.createdAt
    ),
  ]
);

export const rateLimits = pgTable(
  "rate_limits",
  {
    key: varchar("key", { length: 160 }).primaryKey(),
    count: integer("count").notNull(),
    resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
  },
  (table) => [index("rate_limits_reset_at_idx").on(table.resetAt)]
);

export interface StoredPlatformSettings {
  originalPrice: number;
  promoPrice: number;
  promoLabel: string;
  whatsappNumber: string;
  paymentChannelMode: "all" | "qris_ewallet";
  checkoutEnabled: boolean;
}

export const platformSettings = pgTable("platform_settings", {
  id: integer("id").primaryKey(),
  data: jsonb("data").$type<StoredPlatformSettings>().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .defaultNow()
    .notNull(),
});

export const referralCodes = pgTable(
  "referral_codes",
  {
    id: serial("id").primaryKey(),
    code: varchar("code", { length: 40 }).notNull().unique(),
    partnerName: varchar("partner_name", { length: 120 }).default("").notNull(),
    discountType: varchar("discount_type", { length: 20 }).notNull(),
    discountValue: integer("discount_value").notNull(),
    maxUses: integer("max_uses"),
    usedCount: integer("used_count").default(0).notNull(),
    expiresAt: timestamp("expires_at", { withTimezone: true }),
    isActive: boolean("is_active").default(true).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("referral_codes_active_idx").on(table.isActive)]
);

export const orders = pgTable(
  "orders",
  {
    id: serial("id").primaryKey(),
    orderId: varchar("order_id", { length: 64 }).notNull().unique(),
    slug: varchar("slug", { length: 80 }).notNull(),
    label: varchar("label", { length: 120 }).notNull(),
    groomNickname: varchar("groom_nickname", { length: 40 }).notNull(),
    brideNickname: varchar("bride_nickname", { length: 40 }).notNull(),
    templateId: varchar("template_id", { length: 40 }).notNull(),
    passwordHash: text("password_hash").notNull(),
    customerName: varchar("customer_name", { length: 120 }).notNull(),
    customerEmail: varchar("customer_email", { length: 160 }).notNull(),
    customerPhone: varchar("customer_phone", { length: 30 }).notNull(),
    basePrice: integer("base_price").notNull(),
    discountAmount: integer("discount_amount").default(0).notNull(),
    finalAmount: integer("final_amount").notNull(),
    referralCodeId: integer("referral_code_id").references(
      () => referralCodes.id,
      { onDelete: "set null" }
    ),
    referralCodeSnapshot: varchar("referral_code_snapshot", { length: 40 }),
    status: varchar("status", { length: 20 }).default("pending").notNull(),
    paymentType: varchar("payment_type", { length: 40 }),
    midtransTransactionId: varchar("midtrans_transaction_id", { length: 120 }),
    snapToken: text("snap_token"),
    snapRedirectUrl: text("snap_redirect_url"),
    invitationId: integer("invitation_id").references(() => invitations.id, {
      onDelete: "set null",
    }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    paidAt: timestamp("paid_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    index("orders_slug_status_idx").on(table.slug, table.status),
    index("orders_status_created_idx").on(table.status, table.createdAt),
    index("orders_referral_idx").on(table.referralCodeId),
  ]
);

export const customThemes = pgTable(
  "custom_themes",
  {
    id: serial("id").primaryKey(),
    slug: varchar("slug", { length: 60 }).notNull().unique(),
    name: varchar("name", { length: 80 }).notNull(),
    category: varchar("category", { length: 60 }).default("Tema Kustom").notNull(),
    tagline: varchar("tagline", { length: 180 }).default("").notNull(),
    isPublished: boolean("is_published").default(false).notNull(),
    themeConfig: jsonb("theme_config").$type<SiteConfig["theme"]>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [index("custom_themes_published_idx").on(table.isPublished)]
);
