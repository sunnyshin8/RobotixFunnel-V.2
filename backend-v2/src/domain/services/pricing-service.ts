import type { PriceTier } from "../value-objects/pricing.js";

/**
 * Domain Service: Pricing
 * Handles B2B/B2C pricing logic, tier calculations, margin/markup.
 * Pure business logic — no infrastructure dependencies.
 */
export class PricingService {
  private static readonly DEFAULT_VAT_RATE = 0.19; // 19% Romanian VAT

  /**
   * Calculate RRP (Recommended Retail Price) tier pricing from cost tiers.
   * Formula: RRP_tier = Cost_tier × (RRP_base / Cost_base)
   */
  static calculateRRPTiers(
    costTiers: PriceTier[],
    rrpBase: number,
    costBase: number
  ): PriceTier[] {
    if (costBase === 0) return [];
    const ratio = rrpBase / costBase;
    return costTiers.map((tier) => ({
      minQuantity: tier.minQuantity,
      price: Math.round(tier.price * ratio),
    }));
  }

  /** Find the applicable tier price for a given quantity */
  static getApplicablePrice(
    basePriceInBani: number,
    tiers: PriceTier[],
    quantity: number
  ): number {
    if (tiers.length === 0) return basePriceInBani;
    const sorted = [...tiers].sort((a, b) => b.minQuantity - a.minQuantity);
    const applicable = sorted.find((t) => quantity >= t.minQuantity);
    return applicable ? applicable.price : basePriceInBani;
  }

  /** Calculate gross margin percentage */
  static calculateMargin(sellPrice: number, costPrice: number): number {
    if (sellPrice === 0) return 0;
    return ((sellPrice - costPrice) / sellPrice) * 100;
  }

  /** Calculate markup percentage */
  static calculateMarkup(sellPrice: number, costPrice: number): number {
    if (costPrice === 0) return 0;
    return ((sellPrice - costPrice) / costPrice) * 100;
  }

  /** Add VAT to a net amount */
  static addVAT(netAmount: number, vatRate: number = this.DEFAULT_VAT_RATE): number {
    return Math.round(netAmount * (1 + vatRate));
  }

  /** Extract VAT from a gross amount */
  static extractVAT(grossAmount: number, vatRate: number = this.DEFAULT_VAT_RATE): number {
    return Math.round(grossAmount - grossAmount / (1 + vatRate));
  }

  /** Convert bani to RON display */
  static baniToRON(bani: number): number {
    return bani / 100;
  }

  /** Convert RON to bani */
  static ronToBani(ron: number): number {
    return Math.round(ron * 100);
  }
}
