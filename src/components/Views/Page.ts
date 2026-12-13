import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { AppEvents } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';

type PageData = { count: number };

export class Page extends Component<PageData> {
    protected counterElement: HTMLElement;
    protected basketButtonElement: HTMLButtonElement;

    constructor(container: HTMLElement, protected events: IEvents) {
        super(container);
        this.counterElement = ensureElement('.header__basket-counter', container);
        this.basketButtonElement = ensureElement<HTMLButtonElement>('.header__basket', container);
        this.basketButtonElement.addEventListener('click', () => {
            this.events.emit(AppEvents.openBasket, {});
        });
    }

    setCount(count: number): void {
        this.counterElement.textContent = String(count);
    }
}
