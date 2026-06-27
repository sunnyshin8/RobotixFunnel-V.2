/**
 * Value Object: Money
 * Represents a monetary amount with currency.
 * All amounts are stored in the smallest unit (bani for RON, cents for EUR/USD).
 */
export class Money {
  private constructor(
    public readonly amount: number,
    public readonly currency: string
  ) {
    if (!Number.isFinite(amount)) {
      throw new Error("Money amount must be a finite number");
    }
  }

  static create(amount: number, currency: string = "RON"): Money {
    return new Money(Math.round(amount), currency.toUpperCase());
  }

  /** Create Money from a display value (e.g., 150.50 RON = 15050 bani) */
  static fromDisplay(displayAmount: number, currency: string = "RON"): Money {
    return new Money(Math.round(displayAmount * 100), currency.toUpperCase());
  }

  /** Convert to display value (bani → RON) */
  toDisplay(): number {
    return this.amount / 100;
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.amount + other.amount, this.currency);
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.amount - other.amount, this.currency);
  }

  multiply(factor: number): Money {
    return new Money(Math.round(this.amount * factor), this.currency);
  }

  isGreaterThan(other: Money): boolean {
    this.assertSameCurrency(other);
    return this.amount > other.amount;
  }

  isZero(): boolean {
    return this.amount === 0;
  }

  equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  private assertSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new Error(
        `Cannot operate on different currencies: ${this.currency} vs ${other.currency}`
      );
    }
  }
}
