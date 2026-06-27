import { BaseEntity } from "./base-entity.js";

// ============================================================================
// Customer Entity
// ============================================================================

export class Customer extends BaseEntity {
  public email: string;
  public firstName: string;
  public lastName: string;
  public phone: string | null;
  public passwordHash: string | null;
  public isCompany: boolean;
  public companyName: string | null;
  public companyCui: string | null;
  public companyRegistrationNumber: string | null;
  public metadata: Record<string, unknown>;

  constructor(props: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    phone?: string | null;
    passwordHash?: string | null;
    isCompany?: boolean;
    companyName?: string | null;
    companyCui?: string | null;
    companyRegistrationNumber?: string | null;
    metadata?: Record<string, unknown>;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.email = props.email;
    this.firstName = props.firstName;
    this.lastName = props.lastName;
    this.phone = props.phone ?? null;
    this.passwordHash = props.passwordHash ?? null;
    this.isCompany = props.isCompany ?? false;
    this.companyName = props.companyName ?? null;
    this.companyCui = props.companyCui ?? null;
    this.companyRegistrationNumber = props.companyRegistrationNumber ?? null;
    this.metadata = props.metadata ?? {};
  }

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`;
  }

  get displayName(): string {
    return this.isCompany && this.companyName ? this.companyName : this.fullName;
  }
}
