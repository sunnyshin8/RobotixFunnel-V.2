/**
 * Value Object: PriceTier
 * Represents a volume-based pricing tier.
 * E.g., buy 3+ units at 288 RON each, buy 5+ units at 280 RON each.
 */
export class PriceTier {
  constructor(
    public readonly minQuantity: number,
    public readonly price: number // in smallest unit (bani)
  ) {
    if (minQuantity < 1) {
      throw new Error("Minimum quantity must be at least 1");
    }
    if (price < 0) {
      throw new Error("Price cannot be negative");
    }
  }

  static create(minQuantity: number, price: number): PriceTier {
    return new PriceTier(minQuantity, price);
  }

  /**
   * Find the applicable tier price for a given quantity.
   * Tiers are sorted descending by minQuantity — first match wins.
   */
  static findApplicableTier(
    tiers: PriceTier[],
    quantity: number
  ): PriceTier | null {
    const sorted = [...tiers].sort((a, b) => b.minQuantity - a.minQuantity);
    return sorted.find((t) => quantity >= t.minQuantity) ?? null;
  }
}

/**
 * Value Object: InvoiceNumber
 * Auto-generated invoice number in format: RF-YYYY-NNNNNN
 */
export class InvoiceNumber {
  constructor(public readonly value: string) {
    if (!InvoiceNumber.isValid(value)) {
      throw new Error(`Invalid invoice number format: ${value}`);
    }
  }

  static isValid(value: string): boolean {
    return /^RF-\d{4}-\d{6}$/.test(value);
  }

  static generate(year: number, sequence: number): InvoiceNumber {
    const formatted = `RF-${year}-${String(sequence).padStart(6, "0")}`;
    return new InvoiceNumber(formatted);
  }
}

/**
 * Value Object: AWBNumber
 * Auto-generated tracking number for shipments.
 * Format: AWB-ROBO-YYYYMMDD-XXXX
 */
export class AWBNumber {
  constructor(public readonly value: string) {}

  static generate(): AWBNumber {
    const now = new Date();
    const date = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0"),
    ].join("");
    const random = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
    return new AWBNumber(`AWB-ROBO-${date}-${random}`);
  }

  get trackingUrl(): string {
    return `https://www.fancourier.ro/awb-tracking/?awb=${this.value}`;
  }
}
