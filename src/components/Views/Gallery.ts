import { Component } from '../base/Component';

export class Gallery extends Component<object> {
    constructor(container: HTMLElement) {
        super(container);
    }

    setItems(cards: HTMLElement[]): void {
        this.container.replaceChildren(...cards);
    }
}
