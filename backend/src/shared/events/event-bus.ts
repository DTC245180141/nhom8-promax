export interface IDomainEvent {
  eventName: string;
  occurredOn: Date;
  payload: any;
}

export interface EventLogEntry {
  id: string;
  eventName: string;
  occurredOn: string;
  payload: any;
  subscribersNotified: number;
}

export type EventHandler<T extends IDomainEvent = IDomainEvent> = (event: T) => Promise<void> | void;

export class InMemoryEventBus {
  private static instance: InMemoryEventBus;
  private handlers: Map<string, EventHandler[]> = new Map();
  private eventLogs: EventLogEntry[] = [];
  private readonly maxLogs = 50;

  private constructor() {}

  public static getInstance(): InMemoryEventBus {
    if (!InMemoryEventBus.instance) {
      InMemoryEventBus.instance = new InMemoryEventBus();
    }
    return InMemoryEventBus.instance;
  }

  public subscribe<T extends IDomainEvent>(eventName: string, handler: EventHandler<T>): void {
    const list = this.handlers.get(eventName) || [];
    list.push(handler as EventHandler);
    this.handlers.set(eventName, list);
  }

  public async publish<T extends IDomainEvent>(event: T): Promise<void> {
    const list = this.handlers.get(event.eventName) || [];
    this.eventLogs.unshift({
      id: `evt_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      eventName: event.eventName,
      occurredOn: event.occurredOn.toISOString(),
      payload: event.payload,
      subscribersNotified: list.length,
    });
    if (this.eventLogs.length > this.maxLogs) {
      this.eventLogs.length = this.maxLogs;
    }

    for (const handler of list) {
      try {
        await handler(event);
      } catch (error) {
        console.error(`[EventBus] Error handling event ${event.eventName}:`, error);
      }
    }
  }

  public getRecentEvents(): EventLogEntry[] {
    return [...this.eventLogs];
  }
}
