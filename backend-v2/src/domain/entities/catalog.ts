import { BaseEntity } from "./base-entity.js";

// ============================================================================
// Category Entity
// ============================================================================

export class Category extends BaseEntity {
  public name: string;
  public handle: string;
  public description: string | null;
  public parentId: string | null;
  public rank: number;
  public isActive: boolean;
  public metadata: Record<string, unknown>;

  constructor(props: {
    id: string;
    name: string;
    handle: string;
    description?: string | null;
    parentId?: string | null;
    rank?: number;
    isActive?: boolean;
    metadata?: Record<string, unknown>;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.name = props.name;
    this.handle = props.handle;
    this.description = props.description ?? null;
    this.parentId = props.parentId ?? null;
    this.rank = props.rank ?? 0;
    this.isActive = props.isActive ?? true;
    this.metadata = props.metadata ?? {};
  }
}

// ============================================================================
// Brand Entity
// ============================================================================

export class Brand extends BaseEntity {
  public name: string;
  public handle: string;
  public logo: string | null;
  public description: string | null;
  public isActive: boolean;

  constructor(props: {
    id: string;
    name: string;
    handle: string;
    logo?: string | null;
    description?: string | null;
    isActive?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.name = props.name;
    this.handle = props.handle;
    this.logo = props.logo ?? null;
    this.description = props.description ?? null;
    this.isActive = props.isActive ?? true;
  }
}

// ============================================================================
// Sales Channel Entity
// ============================================================================

export class SalesChannel extends BaseEntity {
  public name: string;
  public description: string | null;
  public isDisabled: boolean;

  constructor(props: {
    id: string;
    name: string;
    description?: string | null;
    isDisabled?: boolean;
    createdAt?: Date;
    updatedAt?: Date;
  }) {
    super(props.id, props.createdAt, props.updatedAt);
    this.name = props.name;
    this.description = props.description ?? null;
    this.isDisabled = props.isDisabled ?? false;
  }
}
