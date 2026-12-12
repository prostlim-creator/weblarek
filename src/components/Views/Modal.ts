import { Component } from '../base/Component';

export class Modal extends Component<object> {
    protected closeButton: HTMLButtonElement;
    protected contentContainer: HTMLElement;

    constructor(container: HTMLElement) {
        super(container);
        this.closeButton = container.querySelector('.modal__close') as HTMLButtonElement;
        this.contentContainer = container.querySelector('.modal__content') as HTMLElement;
        this.closeButton.addEventListener('click', () => this.close());
        container.addEventListener('click', (event) => {
            if (event.target === container) this.close();
        });
        document.addEventListener('keydown', (event) => {
            if (event.key === 'Escape' && container.classList.contains('modal_active')) {
                this.close();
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
