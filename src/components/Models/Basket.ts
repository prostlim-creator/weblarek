import { IProduct } from '../../types';
import { AppEvents, EventEmitter } from '../base/Events';

export class Basket {
    protected items: IProduct[] = [];

    constructor(protected events: EventEmitter) {}

    getItems(): IProduct[] {
        return [...this.items];
    }

    addItem(item: IProduct): void {
        if (item.price !== null && !this.contains(item.id)) {
            this.items.push(item);
            this.emitChanged();
        }
    }

    removeItem(item: IProduct): void {
        const items = this.items.filter((basketItem) => basketItem.id !== item.id);
        if (items.length !== this.items.length) {
            this.items = items;
            this.emitChanged();
        }
    }

    clear(): void {
        this.items = [];
        this.emitChanged();
    }

    getTotal(): number {
        return this.items.reduce((total, item) => total + (item.price ?? 0), 0);
    }

    getCount(): number {
        return this.items.length;
    }

    contains(id: string): boolean {
        return this.items.some((item) => item.id === id);
    }

    protected emitChanged(): void {
        this.events.emit(AppEvents.basketChanged, {
            items: this.getItems(),
            total: this.getTotal(),
            count: this.getCount(),
        });
    }
}
