import { IProduct } from '../../types';
import { CDN_URL, categoryMap } from '../../utils/constants';
import { cloneTemplate } from '../../utils/utils';
import { AppEvents, EventEmitter } from '../base/Events';
import { Component } from '../base/Component';

export abstract class Card<T> extends Component<T> {
    protected title: HTMLElement | null;
    protected category: HTMLElement | null;
    protected image: HTMLImageElement | null;
    protected price: HTMLElement | null;

    protected constructor(container: HTMLElement) {
        super(container);
        this.title = container.querySelector('.card__title');
        this.category = container.querySelector('.card__category');
        this.image = container.querySelector('.card__image');
        this.price = container.querySelector('.card__price');
    }

    protected setProduct(item: IProduct): void {
        if (this.title) this.title.textContent = item.title;
        if (this.category) {
            this.category.textContent = item.category;
            this.category.className = `card__category ${categoryMap[item.category as keyof typeof categoryMap] ?? 'card__category_other'}`;
        }
        if (this.image) this.setImage(this.image, `${CDN_URL}${item.image}`, item.title);
        if (this.price) {
            this.price.textContent = item.price === null
                ? 'Недоступно'
                : `${item.price} синапсов`;
        }
    }
}

export class CatalogCard extends Card<{ item: IProduct }> {
    constructor(container: HTMLElement, protected events: EventEmitter) {
        super(container);
        this.container.addEventListener('click', () => {
            if (this.item) {
                this.events.emit(AppEvents.previewProduct, { item: this.item });
            }
        });
    }

    render(data: { item: IProduct }): HTMLElement {
        this.item = data.item;
        this.setProduct(data.item);
        return super.render(data);
    }

    protected item!: IProduct;
}

export class PreviewCard extends Card<{ item: IProduct; inBasket: boolean }> {
    protected description: HTMLElement;
    protected actionButton: HTMLButtonElement;

    constructor(container: HTMLElement, protected events: EventEmitter) {
        super(container);
        this.description = container.querySelector('.card__text') as HTMLElement;
        this.actionButton = container.querySelector('.card__button') as HTMLButtonElement;
        this.actionButton.addEventListener('click', () => {
            if (this.item && this.item.price !== null) {
                this.events.emit(AppEvents.toggleBasketItem, { item: this.item });
            }
        });
    }

    protected item: IProduct | null = null;

    render(data: { item: IProduct; inBasket: boolean }): HTMLElement {
        this.item = data.item;
        this.setProduct(data.item);
        this.description.textContent = data.item.description;
        this.actionButton.textContent = data.item.price === null
            ? 'Недоступно'
            : data.inBasket ? 'Удалить из корзины' : 'В корзину';
        this.actionButton.disabled = data.item.price === null;
        return super.render(data);
    }
}

export function createPreviewCard(events: EventEmitter): PreviewCard {
    return new PreviewCard(cloneTemplate<HTMLElement>('#card-preview'), events);
}
