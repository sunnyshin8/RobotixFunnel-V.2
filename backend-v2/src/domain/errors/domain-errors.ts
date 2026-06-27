// ============================================================================
// Domain Errors - Business rule violations
// ============================================================================
// These errors represent violations of domain invariants and business rules.
// They should be caught and translated to HTTP errors in the presentation layer.
// ============================================================================

export class DomainError extends Error {
  public readonly code: string;

  constructor(message: string, code: string) {
    super(message);
    this.name = "DomainError";
    this.code = code;
  }
}

export class EntityNotFoundError extends DomainError {
  constructor(entity: string, id: string) {
    super(`${entity} with id '${id}' not found`, "ENTITY_NOT_FOUND");
    this.name = "EntityNotFoundError";
  }
}

export class DuplicateEntityError extends DomainError {
  constructor(entity: string, field: string, value: string) {
    super(
      `${entity} with ${field} '${value}' already exists`,
      "DUPLICATE_ENTITY"
    );
    this.name = "DuplicateEntityError";
  }
}

export class InvalidOperationError extends DomainError {
  constructor(message: string) {
    super(message, "INVALID_OPERATION");
    this.name = "InvalidOperationError";
  }
}

export class InsufficientStockError extends DomainError {
  constructor(productId: string, requested: number, available: number) {
    super(
      `Insufficient stock for product '${productId}': requested ${requested}, available ${available}`,
      "INSUFFICIENT_STOCK"
    );
    this.name = "InsufficientStockError";
  }
}

export class InvoiceAlreadyExistsError extends DomainError {
  constructor(orderId: string) {
    super(
      `Invoice already exists for order '${orderId}'`,
      "INVOICE_ALREADY_EXISTS"
    );
    this.name = "InvoiceAlreadyExistsError";
  }
}

export class InvalidInvoiceStateError extends DomainError {
  constructor(invoiceId: string, currentStatus: string, action: string) {
    super(
      `Cannot ${action} invoice '${invoiceId}' in status '${currentStatus}'`,
      "INVALID_INVOICE_STATE"
    );
    this.name = "InvalidInvoiceStateError";
  }
}

export class AuthenticationError extends DomainError {
  constructor(message = "Authentication failed") {
    super(message, "AUTHENTICATION_ERROR");
    this.name = "AuthenticationError";
  }
}

export class AuthorizationError extends DomainError {
  constructor(message = "Insufficient permissions") {
    super(message, "AUTHORIZATION_ERROR");
    this.name = "AuthorizationError";
  }
}

export class ExternalServiceError extends DomainError {
  constructor(service: string, message: string) {
    super(
      `External service '${service}' error: ${message}`,
      "EXTERNAL_SERVICE_ERROR"
    );
    this.name = "ExternalServiceError";
  }
}

export class ValidationError extends DomainError {
  public readonly fields: Record<string, string>;

  constructor(message: string, fields: Record<string, string> = {}) {
    super(message, "VALIDATION_ERROR");
    this.name = "ValidationError";
    this.fields = fields;
  }
}
