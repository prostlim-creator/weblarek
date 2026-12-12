import { Component } from '../base/Component';

type GalleryData = { cards: HTMLElement[] };

export class Gallery extends Component<GalleryData> {
    constructor(container: HTMLElement) {
        super(container);
    }

    render(data: GalleryData): HTMLElement {
        this.container.replaceChildren(...data.cards);
        return super.render(data);
    }
}
