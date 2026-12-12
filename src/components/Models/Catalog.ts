import { IProduct } from '../../types';
import { AppEvents, EventEmitter } from '../base/Events';

export class Catalog {
    protected items: IProduct[] = [];
    protected selected: IProduct | null = null;

    constructor(protected events: EventEmitter) {}

    setItems(items: IProduct[]): void {
        this.items = [...items];
        this.events.emit(AppEvents.catalogChanged, { items: this.getItems() });
    }

    getItems(): IProduct[] {
        return [...this.items];
    }

    getItem(id: string): IProduct | undefined {
        return this.items.find((item) => item.id === id);
    }

    setSelected(item: IProduct | null): void {
        this.selected = item;
        this.events.emit(AppEvents.catalogSelected, { item });
    }

    getSelected(): IProduct | null {
        return this.selected;
    }
}
