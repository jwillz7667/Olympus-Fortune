type EventCallback<T = unknown> = (data: T) => void;

interface EventListener<T = unknown> {
  callback: EventCallback<T>;
  once: boolean;
}

export class EventEmitter {
  private listeners: Map<string, EventListener[]> = new Map();
  private eventHistory: Array<{ event: string; data: unknown; timestamp: number }> = [];
  private historyLimit = 100;

  on<T = unknown>(event: string, callback: EventCallback<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push({ callback: callback as EventCallback, once: false });

    // Return unsubscribe function
    return () => this.off(event, callback);
  }

  once<T = unknown>(event: string, callback: EventCallback<T>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push({ callback: callback as EventCallback, once: true });

    return () => this.off(event, callback);
  }

  off<T = unknown>(event: string, callback: EventCallback<T>): void {
    const eventListeners = this.listeners.get(event);
    if (!eventListeners) return;

    const index = eventListeners.findIndex((listener) => listener.callback === callback);
    if (index !== -1) {
      eventListeners.splice(index, 1);
    }

    if (eventListeners.length === 0) {
      this.listeners.delete(event);
    }
  }

  emit<T = unknown>(event: string, data?: T): void {
    // Store in history for debugging
    this.eventHistory.push({
      event,
      data,
      timestamp: Date.now(),
    });

    // Trim history if needed
    if (this.eventHistory.length > this.historyLimit) {
      this.eventHistory.shift();
    }

    const eventListeners = this.listeners.get(event);
    if (!eventListeners) return;

    // Create a copy to avoid issues if listeners modify the array
    const listenersCopy = [...eventListeners];

    listenersCopy.forEach((listener) => {
      try {
        listener.callback(data);
      } catch (error) {
        console.error(`Error in event listener for ${event}:`, error);
      }

      // Remove one-time listeners
      if (listener.once) {
        this.off(event, listener.callback);
      }
    });
  }

  removeAllListeners(event?: string): void {
    if (event) {
      this.listeners.delete(event);
    } else {
      this.listeners.clear();
    }
  }

  getListenerCount(event: string): number {
    return this.listeners.get(event)?.length ?? 0;
  }

  getEventHistory(): Array<{ event: string; data: unknown; timestamp: number }> {
    return [...this.eventHistory];
  }

  clearHistory(): void {
    this.eventHistory = [];
  }

  hasListeners(event: string): boolean {
    return (this.listeners.get(event)?.length ?? 0) > 0;
  }
}

// Global event bus singleton
export const eventBus = new EventEmitter();
