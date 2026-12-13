import { Component } from '../base/Component';

type GalleryData = { cards: HTMLElement[] };

export class Gallery extends Component<GalleryData> {
    constructor(container: HTMLElement) {
        super(container);
    }

    set cards(cards: HTMLElement[]) {
        this.container.replaceChildren(...cards);
    }
}
