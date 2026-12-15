import type { CreditMovement } from "../api/authApi";
import type { TranslationKey } from "../i18n/locales/en";
import { cleanTitle } from "../utils/clean-title";

export interface HistoryRow {
  key: string;
  createdAt: string;
  amount: number;
  /** A video: its title, and its page when it still exists. */
  video?: { id?: number; title: string; isDeleted: boolean };
  /** Anything else: what it was. */
  label?: TranslationKey;
  isRefunded: boolean;
}

const BY_REFERENCE: Record<string, TranslationKey> = {
  weekly_restore: "credits.movement.weekly",
  referral_reward: "credits.movement.invitation",
  referral_signup: "credits.movement.welcome",
  promo_code: "credits.movement.code",
  github_claim: "credits.movement.github",
};

function labelOf({ type, referenceType, amount }: CreditMovement): TranslationKey {
  const known = BY_REFERENCE[referenceType ?? ""] ?? BY_REFERENCE[type];
  if (known) return known;
  if (type === "purchase") return "credits.movement.purchase";
  return referenceType === "admin_action" && amount > 0 ? "credits.movement.gift" : "credits.movement.adjustment";
}

/**
 * The ledger as a person thinks of it: one row for each video, whatever was charged and given back for it, and one for
 * each other movement. They come newest first, so the order of the first sight of a video is kept.
 */
export function toHistory(movements: CreditMovement[]): HistoryRow[] {
  const rows: HistoryRow[] = [];
  const videos = new Map<string, HistoryRow>();

  for (const movement of movements) {
    const { id, type, referenceId, createdAt, amount, video } = movement;
    if (type !== "spend" && type !== "refund") {
      rows.push({ key: `m${id}`, createdAt, amount, label: labelOf(movement), isRefunded: false });
      continue;
    }

    const key = `v${referenceId || `?${id}`}`;
    let row = videos.get(key);
    if (!row) {
      const title = video?.title === "Untitled Video" ? "" : cleanTitle(video?.title);
      row = { key, createdAt, amount: 0, video: { id: video?.id, title, isDeleted: !video?.id }, isRefunded: false };
      videos.set(key, row);
      rows.push(row);
    }
    // The date of a video is the day it was sent, which is its oldest movement.
    row.createdAt = createdAt;
    if (type === "refund") row.isRefunded = true;
    else row.amount += amount;
  }
  return rows;
}
