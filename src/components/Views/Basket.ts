import { IProduct } from '../../types';
import { cloneTemplate } from '../../utils/utils';
import { AppEvents, EventEmitter } from '../base/Events';
import { Component } from '../base/Component';
import { Card } from './Card';

type BasketCardData = { item: IProduct; index: number };

export class BasketCard extends Card<BasketCardData> {
    protected indexElement: HTMLElement;
    protected removeButton: HTMLButtonElement;
    protected item!: IProduct;

    constructor(container: HTMLElement, protected events: EventEmitter) {
        super(container);
        this.indexElement = container.querySelector('.basket__item-index') as HTMLElement;
        this.removeButton = container.querySelector('.basket__item-delete') as HTMLButtonElement;
        this.removeButton.addEventListener('click', () => {
            this.events.emit(AppEvents.removeBasketItem, { item: this.item });
        });
    }

    render(data: BasketCardData): HTMLElement {
        this.item = data.item;
        this.indexElement.textContent = String(data.index + 1);
        this.setProduct(data.item);
        return super.render(data);
    }
}

type BasketData = { items: IProduct[]; total: number };

export class BasketView extends Component<BasketData> {
    protected list: HTMLElement;
    protected totalElement: HTMLElement;
    protected orderButton: HTMLButtonElement;
    protected cards = new Map<string, BasketCard>();

    constructor(container: HTMLElement, protected events: EventEmitter) {
        super(container);
        this.list = container.querySelector('.basket__list') as HTMLElement;
        this.totalElement = container.querySelector('.basket__price') as HTMLElement;
        this.orderButton = container.querySelector('.basket__button') as HTMLButtonElement;
        this.orderButton.addEventListener('click', () => {
            this.events.emit(AppEvents.openOrder, {});
        });
    }

    render(data?: BasketData): HTMLElement {
        if (!data) return super.render();
        const ids = new Set(data.items.map(({ id }) => id));
        this.cards.forEach((_, id) => {
            if (!ids.has(id)) this.cards.delete(id);
        });
        const rows = data.items.map((item, index) => {
            let card = this.cards.get(item.id);
            if (!card) {
                card = new BasketCard(cloneTemplate<HTMLLIElement>('#card-basket'), this.events);
                this.cards.set(item.id, card);
            }
            return card.render({ item, index });
        });
        this.list.replaceChildren(...rows);
        this.totalElement.textContent = `${data.total} синапсов`;
        this.orderButton.disabled = data.items.length === 0;
        return super.render(data);
    }
}
