import { cloneTemplate } from '../../utils/utils';
import { AppEvents, EventEmitter } from '../base/Events';
import { Component } from '../base/Component';

type SuccessData = { total: number };

export class Success extends Component<SuccessData> {
    protected description: HTMLElement;
    protected closeButton: HTMLButtonElement;

    constructor(container: HTMLElement, protected events: EventEmitter) {
        super(container);
        this.description = container.querySelector('.order-success__description') as HTMLElement;
        this.closeButton = container.querySelector('.order-success__close') as HTMLButtonElement;
        this.closeButton.addEventListener('click', () => {
            this.events.emit(AppEvents.closeModal, {});
        });
    }

    render(data: SuccessData): HTMLElement {
        this.description.textContent = `Списано ${data.total} синапсов`;
        return super.render(data);
    }
}

export function createSuccess(events: EventEmitter): Success {
    return new Success(cloneTemplate<HTMLElement>('#success'), events);
}
