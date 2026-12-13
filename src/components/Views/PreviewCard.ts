import { IEvents } from '../base/Events';
import { AppEvents } from '../../utils/constants';
import { cloneTemplate, ensureElement } from '../../utils/utils';
import { Card } from './Card';

type PreviewCardData = {
    title: string;
    price: string;
    category: string;
    categoryClass: string;
    imageSrc: string;
    imageAlt: string;
    description: string;
    actionButtonText: string;
    actionButtonDisabled: boolean;
};

export class PreviewCard extends Card<PreviewCardData> {
    protected categoryElement: HTMLElement;
    protected imageElement: HTMLImageElement;
    protected descriptionElement: HTMLElement;
    protected actionButtonElement: HTMLButtonElement;

    constructor(container: HTMLElement, protected events: IEvents) {
        super(container);
        this.categoryElement = ensureElement('.card__category', container);
        this.imageElement = ensureElement<HTMLImageElement>('.card__image', container);
        this.descriptionElement = ensureElement('.card__text', container);
        this.actionButtonElement = ensureElement<HTMLButtonElement>('.card__button', container);
        this.actionButtonElement.addEventListener('click', () => {
            this.events.emit(AppEvents.toggleBasketItem);
        });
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

    set description(description: string) {
        this.descriptionElement.textContent = description;
    }

    set actionButtonText(text: string) {
        this.actionButtonElement.textContent = text;
    }

    set actionButtonDisabled(disabled: boolean) {
        this.actionButtonElement.disabled = disabled;
    }
}

export function createPreviewCard(events: IEvents): PreviewCard {
    return new PreviewCard(cloneTemplate<HTMLElement>('#card-preview'), events);
}
