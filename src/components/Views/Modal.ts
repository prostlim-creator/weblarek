import { Component } from '../base/Component';
import { AppEvents, EventEmitter } from '../base/Events';

export class Modal extends Component<object> {
    protected closeButton: HTMLButtonElement;
    protected contentContainer: HTMLElement;

    constructor(container: HTMLElement, protected events: EventEmitter) {
        super(container);
        this.closeButton = container.querySelector('.modal__close') as HTMLButtonElement;
        this.contentContainer = container.querySelector('.modal__content') as HTMLElement;
        this.closeButton.addEventListener('click', () => {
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

    open(content: HTMLElement): void {
        this.contentContainer.replaceChildren(content);
        this.container.classList.add('modal_active');
        document.body.style.overflow = 'hidden';
    }

    close(): void {
        this.container.classList.remove('modal_active');
        this.contentContainer.replaceChildren();
        document.body.style.overflow = '';
    }
}
