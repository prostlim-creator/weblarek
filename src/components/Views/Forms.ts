import { BuyerValidationErrors, TPayment } from '../../types';
import { cloneTemplate } from '../../utils/utils';
import { Component } from '../base/Component';

export class OrderFormView extends Component<object> {
    protected form: HTMLFormElement;
    protected addressInput: HTMLInputElement;
    protected cardButton: HTMLButtonElement;
    protected cashButton: HTMLButtonElement;
    protected submitButton: HTMLButtonElement;
    protected errorContainer: HTMLElement;

    constructor(
        container: HTMLFormElement,
        protected onChange: (data: { payment?: TPayment; address?: string }) => void,
        protected onSubmit: () => void
    ) {
        super(container);
        this.form = container;
        this.addressInput = container.elements.namedItem('address') as HTMLInputElement;
        this.cardButton = container.elements.namedItem('card') as HTMLButtonElement;
        this.cashButton = container.elements.namedItem('cash') as HTMLButtonElement;
        this.submitButton = container.querySelector('.order__button') as HTMLButtonElement;
        this.errorContainer = container.querySelector('.form__errors') as HTMLElement;
        this.addressInput.addEventListener('input', () => this.onChange({ address: this.addressInput.value }));
        this.cardButton.addEventListener('click', () => this.onChange({ payment: 'card' }));
        this.cashButton.addEventListener('click', () => this.onChange({ payment: 'cash' }));
        this.form.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!this.submitButton.disabled) this.onSubmit();
        });
    }

    setData(payment: TPayment | null, address: string, errors: BuyerValidationErrors): void {
        this.addressInput.value = address;
        this.cardButton.classList.toggle('button_alt_active', payment === 'card');
        this.cashButton.classList.toggle('button_alt_active', payment === 'cash');
        this.submitButton.disabled = Object.keys(errors).length > 0;
        this.errorContainer.textContent = Object.values(errors).join('; ');
    }
}

export class ContactsFormView extends Component<object> {
    protected form: HTMLFormElement;
    protected emailInput: HTMLInputElement;
    protected phoneInput: HTMLInputElement;
    protected submitButton: HTMLButtonElement;
    protected errorContainer: HTMLElement;

    constructor(
        container: HTMLFormElement,
        protected onChange: (data: { email?: string; phone?: string }) => void,
        protected onSubmit: () => void
    ) {
        super(container);
        this.form = container;
        this.emailInput = container.elements.namedItem('email') as HTMLInputElement;
        this.phoneInput = container.elements.namedItem('phone') as HTMLInputElement;
        this.submitButton = container.querySelector('button[type="submit"]') as HTMLButtonElement;
        this.errorContainer = container.querySelector('.form__errors') as HTMLElement;
        this.emailInput.addEventListener('input', () => this.onChange({ email: this.emailInput.value }));
        this.phoneInput.addEventListener('input', () => this.onChange({ phone: this.phoneInput.value }));
        this.form.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!this.submitButton.disabled) this.onSubmit();
        });
    }

    setData(email: string, phone: string, errors: BuyerValidationErrors): void {
        this.emailInput.value = email;
        this.phoneInput.value = phone;
        this.submitButton.disabled = Object.keys(errors).length > 0;
        this.errorContainer.textContent = Object.values(errors).join('; ');
    }

    setServerError(message: string): void {
        this.errorContainer.textContent = message;
    }
}

export function createOrderForm(
    onChange: (data: { payment?: TPayment; address?: string }) => void,
    onSubmit: () => void
): { container: HTMLFormElement; view: OrderFormView } {
    const container = cloneTemplate<HTMLFormElement>('#order');
    return { container, view: new OrderFormView(container, onChange, onSubmit) };
}

export function createContactsForm(
    onChange: (data: { email?: string; phone?: string }) => void,
    onSubmit: () => void
): { container: HTMLFormElement; view: ContactsFormView } {
    const container = cloneTemplate<HTMLFormElement>('#contacts');
    return { container, view: new ContactsFormView(container, onChange, onSubmit) };
}
