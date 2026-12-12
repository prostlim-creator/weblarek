import { Component } from '../base/Component';
import { AppEvents, EventEmitter } from '../base/Events';

type PageData = { count: number };

export class Page extends Component<PageData> {
    protected counter: HTMLElement;
    protected basketButton: HTMLButtonElement;

    constructor(container: HTMLElement, protected events: EventEmitter) {
        super(container);
        this.counter = container.querySelector('.header__basket-counter') as HTMLElement;
        this.basketButton = container.querySelector('.header__basket') as HTMLButtonElement;
        this.basketButton.addEventListener('click', () => {
            this.events.emit(AppEvents.openBasket, {});
        });
    }

    render(data: PageData): HTMLElement {
        this.counter.textContent = String(data.count);
        return super.render(data);
    }
}
