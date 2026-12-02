import type { ComponentType, CSSProperties } from "react";
import { SiShopify, SiWoocommerce, SiEtsy, SiGoogle, SiFacebook, SiTiktok } from "react-icons/si";
import { FaAmazon } from "react-icons/fa6";
import { Store } from "lucide-react";

export interface ChannelBrand {
  icon: ComponentType<{ className?: string; style?: CSSProperties }>;
  /** Official brand color, used for icon tint / accent only — never as a full background (TikTok's is pure black). */
  color: string;
}

const BRANDS: Record<string, ChannelBrand> = {
  shopify: { icon: SiShopify, color: "#96bf48" },
  woocommerce: { icon: SiWoocommerce, color: "#96588a" },
  etsy: { icon: SiEtsy, color: "#f56400" },
  amazon: { icon: FaAmazon, color: "#ff9900" },
  google: { icon: SiGoogle, color: "#4285f4" },
  facebook: { icon: SiFacebook, color: "#1877f2" },
  tiktok: { icon: SiTiktok, color: "#000000" },
};

const FALLBACK: ChannelBrand = { icon: Store, color: "#75705f" };

/**
 * Resolves a channel's real brand icon from its slug (preferred) or, for
 * audits scored before `slug` existed on AuditChannelScore/AuditBlocker,
 * by matching known brand names inside the display name (e.g. "TikTok Shop",
 * "Google Merchant", "Facebook Catalog" all contain their slug).
 */
export function getChannelBrand(slug: string | undefined, name: string): ChannelBrand {
  if (slug && BRANDS[slug]) return BRANDS[slug];
  const haystack = name.toLowerCase();
  const match = Object.keys(BRANDS).find((key) => haystack.includes(key));
  return match ? BRANDS[match] : FALLBACK;
}
