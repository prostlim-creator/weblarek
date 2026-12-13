import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';

type CardData = {
    title: string;
    price: string;
};

export abstract class Card<T extends CardData> extends Component<T> {
    protected titleElement: HTMLElement;
    protected priceElement: HTMLElement;

    protected constructor(container: HTMLElement) {
        super(container);
        this.titleElement = ensureElement('.card__title', container);
        this.priceElement = ensureElement('.card__price', container);
    }

    setTitle(title: string): void {
        this.titleElement.textContent = title;
    }

    setPrice(price: string): void {
        this.priceElement.textContent = price;
    }
}
