// ============================================================================
// CDM - Canonical Data Model / Clean Domain Model
// ============================================================================
// This is the innermost layer of the Clean Architecture.
// It contains:
//   - Entities: Core business objects with identity
//   - Value Objects: Immutable objects defined by their attributes
//   - Domain Events: Things that happen in the domain
//   - Repository Interfaces: Ports for data access (no implementation here)
//   - Domain Services: Business logic that doesn't belong to a single entity
//   - Domain Errors: Business rule violations
//
// RULES:
//   1. NO external dependencies (no ORM, no HTTP, no framework imports)
//   2. No knowledge of infrastructure (DB, APIs, caching)
//   3. Pure TypeScript only
//   4. All repository interfaces defined here, implemented in infrastructure
// ============================================================================

export * from "./entities/index.js";
export * from "./value-objects/index.js";
export * from "./events/index.js";
export * from "./repositories/index.js";
export * from "./services/index.js";
export * from "./errors/domain-errors.js";
