import { BuyerValidationErrors, TPayment } from '../../types';
import { cloneTemplate } from '../../utils/utils';
import { AppEvents, EventEmitter } from '../base/Events';
import { Component } from '../base/Component';

abstract class Form<T> extends Component<T> {
    protected form: HTMLFormElement;
    protected submitButton: HTMLButtonElement;
    protected errorContainer: HTMLElement;

    protected constructor(container: HTMLFormElement, events: EventEmitter, submitEvent: string) {
        super(container);
        this.form = container;
        this.submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        this.errorContainer = container.querySelector('.form__errors') as HTMLElement;
        this.form.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!this.submitButton.disabled) events.emit(submitEvent, {});
        });
    }

    protected setErrors(errors: BuyerValidationErrors | string): void {
        this.errorContainer.textContent = typeof errors === 'string'
            ? errors
            : Object.values(errors).join('; ');
    }
}

type OrderFormData = {
    payment: TPayment | null;
    address: string;
    errors: BuyerValidationErrors | string;
};

export class OrderFormView extends Form<OrderFormData> {
    protected addressInput: HTMLInputElement;
    protected cardButton: HTMLButtonElement;
    protected cashButton: HTMLButtonElement;

    constructor(container: HTMLFormElement, events: EventEmitter) {
        super(container, events, AppEvents.openContacts);
        this.addressInput = container.elements.namedItem('address') as HTMLInputElement;
        this.cardButton = container.elements.namedItem('card') as HTMLButtonElement;
        this.cashButton = container.elements.namedItem('cash') as HTMLButtonElement;
        this.addressInput.addEventListener('input', () => {
            events.emit(AppEvents.buyerFieldChanged, { address: this.addressInput.value });
        });
        this.cardButton.addEventListener('click', () => {
            events.emit(AppEvents.buyerFieldChanged, { payment: 'card' });
        });
        this.cashButton.addEventListener('click', () => {
            events.emit(AppEvents.buyerFieldChanged, { payment: 'cash' });
        });
    }

    render(data?: OrderFormData): HTMLElement {
        if (!data) return super.render();
        if (this.addressInput.value !== data.address) this.addressInput.value = data.address;
        this.cardButton.classList.toggle('button_alt-active', data.payment === 'card');
        this.cashButton.classList.toggle('button_alt-active', data.payment === 'cash');
        this.submitButton.disabled = Object.keys(data.errors).length > 0;
        this.setErrors(data.errors);
        return super.render(data);
    }
}

type ContactsFormData = {
    email: string;
    phone: string;
    errors: BuyerValidationErrors | string;
};

export class ContactsFormView extends Form<ContactsFormData> {
    protected emailInput: HTMLInputElement;
    protected phoneInput: HTMLInputElement;

    constructor(container: HTMLFormElement, events: EventEmitter) {
        super(container, events, AppEvents.submitOrder);
        this.emailInput = container.elements.namedItem('email') as HTMLInputElement;
        this.phoneInput = container.elements.namedItem('phone') as HTMLInputElement;
        this.emailInput.addEventListener('input', () => {
            events.emit(AppEvents.buyerFieldChanged, { email: this.emailInput.value });
        });
        this.phoneInput.addEventListener('input', () => {
            events.emit(AppEvents.buyerFieldChanged, { phone: this.phoneInput.value });
        });
    }

    render(data?: ContactsFormData): HTMLElement {
        if (!data) return super.render();
        if (this.emailInput.value !== data.email) this.emailInput.value = data.email;
        if (this.phoneInput.value !== data.phone) this.phoneInput.value = data.phone;
        this.submitButton.disabled = Object.keys(data.errors).length > 0;
        this.setErrors(data.errors);
        return super.render(data);
    }
}

export function createOrderForm(events: EventEmitter): OrderFormView {
    return new OrderFormView(cloneTemplate<HTMLFormElement>('#order'), events);
}

export function createContactsForm(events: EventEmitter): ContactsFormView {
    return new ContactsFormView(cloneTemplate<HTMLFormElement>('#contacts'), events);
}
