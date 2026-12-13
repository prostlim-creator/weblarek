import { TPayment } from '../../types';
import { IEvents } from '../base/Events';
import { AppEvents } from '../../utils/constants';
import { cloneTemplate, ensureElement } from '../../utils/utils';
import { Form } from './Form';

export type OrderFormViewData = {
    payment: TPayment | null;
    address: string;
    errors: string;
    isValid: boolean;
};

export class OrderFormView extends Form<OrderFormViewData> {
    protected addressInput: HTMLInputElement;
    protected cardButtonElement: HTMLButtonElement;
    protected cashButtonElement: HTMLButtonElement;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, events, AppEvents.openContacts);
        this.addressInput = ensureElement<HTMLInputElement>('[name="address"]', container);
        this.cardButtonElement = ensureElement<HTMLButtonElement>('[name="card"]', container);
        this.cashButtonElement = ensureElement<HTMLButtonElement>('[name="cash"]', container);
        this.addressInput.addEventListener('input', () => {
            events.emit(AppEvents.buyerFieldChanged, { address: this.addressInput.value });
        });
        this.cardButtonElement.addEventListener('click', () => {
            events.emit(AppEvents.buyerFieldChanged, { payment: 'card' });
        });
        this.cashButtonElement.addEventListener('click', () => {
            events.emit(AppEvents.buyerFieldChanged, { payment: 'cash' });
        });
    }

    setAddress(address: string): void {
        if (this.addressInput.value !== address) this.addressInput.value = address;
    }

    setPayment(payment: TPayment | null): void {
        this.cardButtonElement.classList.toggle('button_alt-active', payment === 'card');
        this.cashButtonElement.classList.toggle('button_alt-active', payment === 'cash');
    }
}

export function createOrderForm(events: IEvents): OrderFormView {
    return new OrderFormView(cloneTemplate<HTMLFormElement>('#order'), events);
}
