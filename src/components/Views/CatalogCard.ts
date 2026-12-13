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

    setCategory(category: string, categoryClass: string): void {
        this.categoryElement.textContent = category;
        this.categoryElement.className = `card__category ${categoryClass}`;
    }

    setImageSource(src: string, alt: string): void {
        this.setImage(this.imageElement, src, alt);
    }
}
