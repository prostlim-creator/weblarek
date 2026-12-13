import { ensureElement } from '../../utils/utils';
import { Card } from './Card';

type BasketCardData = {
    title: string;
    price: string;
    index: number;
};

export class BasketCard extends Card<BasketCardData> {
    protected indexElement: HTMLElement;
    protected removeButtonElement: HTMLButtonElement;

    constructor(container: HTMLElement, onRemove: () => void) {
        super(container);
        this.indexElement = ensureElement('.basket__item-index', container);
        this.removeButtonElement = ensureElement<HTMLButtonElement>('.basket__item-delete', container);
        this.removeButtonElement.addEventListener('click', onRemove);
    }

    setIndex(index: number): void {
        this.indexElement.textContent = String(index + 1);
    }
}
