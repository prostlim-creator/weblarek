import { Component } from '../base/Component';
import { IEvents } from '../base/Events';
import { AppEvents } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';

type ModalData = { content: HTMLElement };

export class Modal extends Component<ModalData> {
    protected closeButtonElement: HTMLButtonElement;
    protected contentContainerElement: HTMLElement;
    protected handleKeydown = (event: KeyboardEvent): void => {
        if (event.key === 'Escape' && this.container.classList.contains('modal_active')) {
            this.events.emit(AppEvents.closeModal, {});
        }
    };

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
    }

    set content(content: HTMLElement) {
        this.contentContainerElement.replaceChildren(content);
    }

    open(content: HTMLElement): void {
        this.render({ content });
        this.container.classList.add('modal_active');
        document.addEventListener('keydown', this.handleKeydown);
    }

    close(): void {
        this.container.classList.remove('modal_active');
        this.contentContainerElement.replaceChildren();
        document.removeEventListener('keydown', this.handleKeydown);
    }
}
