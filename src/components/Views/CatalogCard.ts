import { ensureElement } from '../../utils/utils';
import { Card } from './Card';

type CatalogCardData = {
    title: string;
    price: string;
    category: string;
    categoryClass: string;
    imageSrc: string;
    imageAlt: string;
};

export class CatalogCard extends Card<CatalogCardData> {
    protected categoryElement: HTMLElement;
    protected imageElement: HTMLImageElement;

    constructor(container: HTMLElement, onClick: () => void) {
        super(container);
        this.categoryElement = ensureElement('.card__category', container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
        this.container.addEventListener('click', onClick);
    }

    set category(category: string) {
        this.categoryElement.textContent = category;
    }

    set categoryClass(categoryClass: string) {
        this.categoryElement.className = `card__category ${categoryClass}`;
    }

    set imageSrc(src: string) {
        this.setImage(this.imageElement, src);
    }

    set imageAlt(alt: string) {
        this.imageElement.alt = alt;
    }
}
