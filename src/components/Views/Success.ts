import { cloneTemplate } from '../../utils/utils';
import { IEvents } from '../base/Events';
import { Component } from '../base/Component';
import { AppEvents } from '../../utils/constants';
import { ensureElement } from '../../utils/utils';

type SuccessData = { total: number };

export class Success extends Component<SuccessData> {
    protected descriptionElement: HTMLElement;
    protected closeButtonElement: HTMLButtonElement;

    constructor(container: HTMLElement, protected events: IEvents) {
        super(container);
        this.descriptionElement = ensureElement('.order-success__description', container);
        this.closeButtonElement = ensureElement<HTMLButtonElement>('.order-success__close', container);
        this.closeButtonElement.addEventListener('click', () => {
            this.events.emit(AppEvents.closeModal, {});
        });
    }

    setTotal(total: number): void {
        this.descriptionElement.textContent = `Списано ${total} синапсов`;
    }
}

export function createSuccess(events: IEvents): Success {
    return new Success(cloneTemplate<HTMLElement>('#success'), events);
}
