import { IProduct } from '../../types';
import { CDN_URL, categoryMap } from '../../utils/constants';
import { cloneTemplate } from '../../utils/utils';
import { Component } from '../base/Component';

export class CatalogCard extends Component<IProduct> {
    protected title: HTMLElement;
    protected category: HTMLElement;
    protected image: HTMLImageElement;
    protected price: HTMLElement;

    constructor(container: HTMLElement, protected onClick: (item: IProduct) => void) {
        super(container);
        this.title = container.querySelector('.card__title') as HTMLElement;
        this.category = container.querySelector('.card__category') as HTMLElement;
        this.image = container.querySelector('.card__image') as HTMLImageElement;
        this.price = container.querySelector('.card__price') as HTMLElement;
    }

    setData(item: IProduct): void {
        this.title.textContent = item.title;
        this.category.textContent = item.category;
        this.category.className = `card__category ${categoryMap[item.category as keyof typeof categoryMap] ?? 'card__category_other'}`;
        this.setImage(this.image, `${CDN_URL}${item.image}`, item.title);
        this.price.textContent = item.price === null ? 'Недоступно' : `${item.price} синапсов`;
        this.container.classList.toggle('card_disabled', item.price === null);
        (this.container as HTMLButtonElement).disabled = item.price === null;
        this.container.onclick = () => this.onClick(item);
    }
}

export class PreviewCard extends Component<IProduct> {
    protected title: HTMLElement;
    protected category: HTMLElement;
    protected description: HTMLElement;
    protected image: HTMLImageElement;
    protected price: HTMLElement;
    protected actionButton: HTMLButtonElement;

    constructor(container: HTMLElement, protected onAction: (item: IProduct) => void) {
        super(container);
        this.title = container.querySelector('.card__title') as HTMLElement;
        this.category = container.querySelector('.card__category') as HTMLElement;
        this.description = container.querySelector('.card__text') as HTMLElement;
        this.image = container.querySelector('.card__image') as HTMLImageElement;
        this.price = container.querySelector('.card__price') as HTMLElement;
        this.actionButton = container.querySelector('.card__button') as HTMLButtonElement;
    }

    setData(item: IProduct, inBasket: boolean): void {
        this.title.textContent = item.title;
        this.category.textContent = item.category;
        this.category.className = `card__category ${categoryMap[item.category as keyof typeof categoryMap] ?? 'card__category_other'}`;
        this.description.textContent = item.description;
        this.setImage(this.image, `${CDN_URL}${item.image}`, item.title);
        this.price.textContent = item.price === null ? 'Недоступно' : `${item.price} синапсов`;
        this.actionButton.textContent = inBasket ? 'Удалить из корзины' : 'В корзину';
        this.actionButton.disabled = item.price === null;
        this.actionButton.onclick = () => this.onAction(item);
    }
}

export function createCatalogCard(item: IProduct, onClick: (item: IProduct) => void): HTMLElement {
    const container = cloneTemplate<HTMLButtonElement>('#card-catalog');
    const card = new CatalogCard(container, onClick);
    card.setData(item);
    return container;
}

export function createPreviewCard(
    item: IProduct,
    inBasket: boolean,
    onAction: (item: IProduct) => void
): HTMLElement {
    const container = cloneTemplate<HTMLElement>('#card-preview');
    const card = new PreviewCard(container, onAction);
    card.setData(item, inBasket);
    return container;
}
