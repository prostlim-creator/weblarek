import { Component } from '../base/Component';

export class Page extends Component<object> {
    protected counter: HTMLElement;
    protected basketButton: HTMLButtonElement;

    constructor(container: HTMLElement, onOpenBasket: () => void) {
        super(container);
        this.counter = container.querySelector('.header__basket-counter') as HTMLElement;
        this.basketButton = container.querySelector('.header__basket') as HTMLButtonElement;
        this.basketButton.addEventListener('click', onOpenBasket);
    }

    setCounter(count: number): void {
        this.counter.textContent = String(count);
    }
}
