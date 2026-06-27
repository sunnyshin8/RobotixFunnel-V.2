import type { DomainEvent } from "../../domain/events/domain-events.js";

/**
 * Application Event Bus Interface
 * Decouples event publishers from subscribers.
 */
export type EventHandler = (event: DomainEvent) => Promise<void>;

export class EventBus {
  private handlers = new Map<string, EventHandler[]>();

  /** Register an event handler */
  on(eventName: string, handler: EventHandler): void {
    const existing = this.handlers.get(eventName) ?? [];
    existing.push(handler);
    this.handlers.set(eventName, existing);
  }

  /** Dispatch an event to all registered handlers */
  async emit(event: DomainEvent): Promise<void> {
    const handlers = this.handlers.get(event.eventName) ?? [];
    const results = await Promise.allSettled(
      handlers.map((handler) => handler(event))
    );

    // Log failures but don't throw
    for (const result of results) {
      if (result.status === "rejected") {
        console.error(
          `[EventBus] Handler failed for ${event.eventName}:`,
          result.reason
        );
      }
    }
  }

  /** Dispatch multiple events */
  async emitAll(events: DomainEvent[]): Promise<void> {
    for (const event of events) {
      await this.emit(event);
    }
  }
}
