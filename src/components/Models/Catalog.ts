import { IProduct } from '../../types';
import { IEvents } from '../base/Events';
import { AppEvents } from '../../utils/constants';

export class Catalog {
    protected items: IProduct[] = [];
    protected selected: IProduct | null = null;

    constructor(protected events: IEvents) {}

    setItems(items: IProduct[]): void {
        this.items = [...items];
        this.events.emit(AppEvents.catalogChanged);
    }

    getItems(): IProduct[] {
        return [...this.items];
    }

    getItem(id: string): IProduct | undefined {
        return this.items.find((item) => item.id === id);
    }

    setSelected(item: IProduct | null): void {
        this.selected = item;
        this.events.emit(AppEvents.catalogSelected);
    }

    getSelected(): IProduct | null {
        return this.selected;
    }
}
