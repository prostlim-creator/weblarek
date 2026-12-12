import { IProduct } from '../../types';
import { cloneTemplate } from '../../utils/utils';
import { Component } from '../base/Component';

export class BasketView extends Component<IProduct[]> {
    protected list: HTMLElement;
    protected total: HTMLElement;
    protected orderButton: HTMLButtonElement;

    constructor(
        container: HTMLElement,
        protected onRemove: (item: IProduct) => void,
        protected onOrder: () => void
    ) {
        super(container);
        this.list = container.querySelector('.basket__list') as HTMLElement;
        this.total = container.querySelector('.basket__price') as HTMLElement;
        this.orderButton = container.querySelector('.basket__button') as HTMLButtonElement;
        this.orderButton.addEventListener('click', () => this.onOrder());
    }

    setData(items: IProduct[], total: number): void {
        this.list.replaceChildren();
        items.forEach((item, index) => {
            const row = cloneTemplate<HTMLLIElement>('#card-basket');
            row.querySelector('.basket__item-index')!.textContent = String(index + 1);
            row.querySelector('.card__title')!.textContent = item.title;
            row.querySelector('.card__price')!.textContent = `${item.price ?? 0} синапсов`;
            const removeButton = row.querySelector('.basket__item-delete') as HTMLButtonElement;
            removeButton.addEventListener('click', () => this.onRemove(item));
            this.list.append(row);
        });
        this.total.textContent = `${total} синапсов`;
        this.orderButton.disabled = items.length === 0;
    }
}
