import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { AppEvents } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';

type ModalData = { content: HTMLElement };

export class Modal extends Component<ModalData> {
    protected closeButtonElement: HTMLButtonElement;
    protected contentContainerElement: HTMLElement;

    constructor(container: HTMLElement, protected events: IEvents) {
        super(container);
        this.closeButtonElement = ensureElement<HTMLButtonElement>('.modal__close', container);
        this.contentContainerElement = ensureElement('.modal__content', container);
        this.closeButtonElement.addEventListener('click', () => {
            this.events.emit(AppEvents.closeModal, {});
        });
        container.addEventListener('click', (event) => {
            if (event.target === container) this.events.emit(AppEvents.closeModal, {});
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && container.classList.contains('modal_active')) {
                this.events.emit(AppEvents.closeModal, {});
            }
        });
    }

    setContent(content: HTMLElement): void {
        this.contentContainerElement.replaceChildren(content);
    }

    open(content: HTMLElement): void {
        this.setContent(content);
        this.container.classList.add('modal_active');
        document.body.style.overflow = 'hidden';
    }

    close(): void {
        this.container.classList.remove('modal_active');
        this.contentContainerElement.replaceChildren();
        document.body.style.overflow = '';
    }
}
