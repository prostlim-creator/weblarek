import { IEvents } from '../base/Events';
import { AppEvents } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';
import { Component } from '../base/Component';

type BasketViewData = {
    items: HTMLElement[];
    total: number;
    orderButtonDisabled: boolean;
};

export class BasketView extends Component<BasketViewData> {
    protected listElement: HTMLElement;
    protected totalElement: HTMLElement;
    protected orderButtonElement: HTMLButtonElement;

    constructor(container: HTMLElement, protected events: IEvents) {
        super(container);
        this.listElement = ensureElement('.basket__list', container);
        this.totalElement = ensureElement('.basket__price', container);
        this.orderButtonElement = ensureElement<HTMLButtonElement>('.basket__button', container);
        this.orderButtonElement.addEventListener('click', () => {
            this.events.emit(AppEvents.openOrder, {});
        });
    }

    setItems(items: HTMLElement[]): void {
        this.listElement.replaceChildren(...items);
    }

    setTotal(total: number): void {
        this.totalElement.textContent = `${total} синапсов`;
    }

    setOrderButtonDisabled(disabled: boolean): void {
        this.orderButtonElement.disabled = disabled;
    }
}
