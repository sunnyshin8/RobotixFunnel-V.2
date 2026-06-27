/**
 * Value Object: Address
 * Represents a physical/billing/shipping address.
 * Supports Romanian B2B fields (CUI, registration number).
 */
export class Address {
  constructor(
    public readonly firstName: string,
    public readonly lastName: string,
    public readonly company: string | null,
    public readonly address1: string,
    public readonly address2: string | null,
    public readonly city: string,
    public readonly postalCode: string,
    public readonly province: string | null,
    public readonly countryCode: string,
    public readonly phone: string | null,
    public readonly isCompany: boolean = false,
    public readonly companyCui: string | null = null,
    public readonly companyRegistrationNumber: string | null = null
  ) {}

  static create(props: {
    firstName: string;
    lastName: string;
    company?: string | null;
    address1: string;
    address2?: string | null;
    city: string;
    postalCode: string;
    province?: string | null;
    countryCode: string;
    phone?: string | null;
    isCompany?: boolean;
    companyCui?: string | null;
    companyRegistrationNumber?: string | null;
  }): Address {
    return new Address(
      props.firstName,
      props.lastName,
      props.company ?? null,
      props.address1,
      props.address2 ?? null,
      props.city,
      props.postalCode,
      props.province ?? null,
      props.countryCode,
      props.phone ?? null,
      props.isCompany ?? false,
      props.companyCui ?? null,
      props.companyRegistrationNumber ?? null
    );
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get displayName(): string {
    return this.isCompany && this.company ? this.company : this.fullName;
  }

  equals(other: Address): boolean {
    return (
      this.address1 === other.address1 &&
      this.city === other.city &&
      this.postalCode === other.postalCode &&
      this.countryCode === other.countryCode
    );
  }
}
