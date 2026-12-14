"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryEventBus = void 0;
class InMemoryEventBus {
    static instance;
    handlers = new Map();
    eventLogs = [];
    maxLogs = 50;
    constructor() { }
    static getInstance() {
        if (!InMemoryEventBus.instance) {
            InMemoryEventBus.instance = new InMemoryEventBus();
        }
        return InMemoryEventBus.instance;
    }
    subscribe(eventName, handler) {
        const list = this.handlers.get(eventName) || [];
        list.push(handler);
        this.handlers.set(eventName, list);
    }
    async publish(event) {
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
            }
            catch (error) {
                console.error(`[EventBus] Error handling event ${event.eventName}:`, error);
            }
        }
    }
    getRecentEvents() {
        return [...this.eventLogs];
    }
}
exports.InMemoryEventBus = InMemoryEventBus;
