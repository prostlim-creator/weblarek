import { IEvents } from '../base/Events';
import { AppEvents } from '../../utils/constants';
import { cloneTemplate, ensureElement } from '../../utils/utils';
import { Form } from './Form';

export type ContactsFormViewData = {
    email: string;
    phone: string;
    errors: string;
    isValid: boolean;
};

export class ContactsFormView extends Form<ContactsFormViewData> {
    protected emailInput: HTMLInputElement;
    protected phoneInput: HTMLInputElement;

    constructor(container: HTMLFormElement, events: IEvents) {
        super(container, events, AppEvents.submitOrder);
        this.emailInput = ensureElement<HTMLInputElement>('[name="email"]', container);
        this.phoneInput = ensureElement<HTMLInputElement>('[name="phone"]', container);
        this.emailInput.addEventListener('input', () => {
            events.emit(AppEvents.buyerFieldChanged, { email: this.emailInput.value });
        });
        this.phoneInput.addEventListener('input', () => {
            events.emit(AppEvents.buyerFieldChanged, { phone: this.phoneInput.value });
        });
    }

    setEmail(email: string): void {
        if (this.emailInput.value !== email) this.emailInput.value = email;
    }

    setPhone(phone: string): void {
        if (this.phoneInput.value !== phone) this.phoneInput.value = phone;
    }
}

export function createContactsForm(events: IEvents): ContactsFormView {
    return new ContactsFormView(cloneTemplate<HTMLFormElement>('#contacts'), events);
}
