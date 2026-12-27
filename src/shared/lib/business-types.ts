/**
 * Shared catalog of business (store) types and merchant types.
 * Single source of truth — replaces per-page duplicate maps.
 */

export interface BusinessTypeOption {
  value: number;
  label: string;
}

export const BUSINESS_TYPES: BusinessTypeOption[] = [
  { value: 1, label: "Market / Bakkal" },
  { value: 2, label: "Süpermarket" },
  { value: 3, label: "Fırın" },
  { value: 4, label: "Restoran" },
  { value: 5, label: "Eczane" },
  { value: 6, label: "Kozmetik" },
  { value: 7, label: "Elektronik" },
  { value: 8, label: "Giyim" },
  { value: 9, label: "Ev ve Mobilya" },
  { value: 10, label: "Kasap" },
  { value: 11, label: "Balıkçı" },
  { value: 12, label: "Manav" },
  { value: 13, label: "Kafe" },
  { value: 14, label: "Tatlı ve Pastane" },
  { value: 15, label: "Pet Shop" },
  { value: 16, label: "Kitapçı" },
  { value: 17, label: "Kuyumcu" },
  { value: 18, label: "Spor ve Fitness" },
  { value: 19, label: "Çiçek ve Hediye" },
  { value: 20, label: "Diğer" },
];

export const BUSINESS_TYPE_LABELS: Record<number, string> = Object.fromEntries(
  BUSINESS_TYPES.map((type) => [type.value, type.label]),
);

export function getBusinessTypeLabel(typeId: number | null | undefined): string {
  if (typeId == null) return "Diğer";
  return BUSINESS_TYPE_LABELS[typeId] ?? "Diğer";
}

export interface MerchantTypeOption {
  value: number;
  label: string;
}

export const MERCHANT_TYPES: MerchantTypeOption[] = [
  { value: 1, label: "Şahıs İşletmesi" },
  { value: 2, label: "Özel Şirket" },
  { value: 3, label: "Limited veya Anonim Şirket" },
];

/** Business types whose storefront AI assistant should use nutrition mode. */
const NUTRITION_AI_BUSINESS_TYPE_IDS = new Set<number>([1, 2, 3, 4, 10, 11, 12, 13, 14]);

export function aiAssistantModeForBusinessType(typeName: string): "nutrition" | "shopping" {
  const known = BUSINESS_TYPES.some((type) => type.label === typeName);
  if (!known) return "shopping";
  const match = BUSINESS_TYPES.find((type) => type.label === typeName);
  return match && NUTRITION_AI_BUSINESS_TYPE_IDS.has(match.value) ? "nutrition" : "shopping";
}
