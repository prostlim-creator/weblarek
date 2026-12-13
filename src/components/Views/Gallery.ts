import { Component } from '../base/Component';

type GalleryData = { cards: HTMLElement[] };

export class Gallery extends Component<GalleryData> {
    constructor(container: HTMLElement) {
        super(container);
    }

    setCards(cards: HTMLElement[]): void {
        this.container.replaceChildren(...cards);
    }
}
