import { BuyerValidationErrors, IBuyer, TPayment } from '../../types';
import { AppEvents, EventEmitter } from '../base/Events';

export class Buyer {
    protected data: IBuyer = {
        payment: null,
        email: '',
        phone: '',
        address: '',
    };

    constructor(protected events: EventEmitter) {}

    protected setData(data: Partial<IBuyer>): void {
        const changed = Object.keys(data).filter(
            (key) => this.data[key as keyof IBuyer] !== data[key as keyof IBuyer]
        ) as (keyof IBuyer)[];
        if (changed.length === 0) return;
        this.data = { ...this.data, ...data };
        this.emitChanged(changed);
    }

    getData(): IBuyer {
        return { ...this.data };
    }

    clear(): void {
        this.data = {
            payment: null,
            email: '',
            phone: '',
            address: '',
        };
        this.emitChanged(['payment', 'email', 'phone', 'address']);
    }

    setPayment(payment: TPayment | null): void {
        this.setData({ payment });
    }

    setEmail(email: string): void {
        this.setData({ email });
    }

    setPhone(phone: string): void {
        this.setData({ phone });
    }

    setAddress(address: string): void {
        this.setData({ address });
    }

    protected emitChanged(changed: (keyof IBuyer)[]): void {
        this.events.emit(AppEvents.buyerChanged, {
            data: this.getData(),
            changed,
        });
    }

    validate(): BuyerValidationErrors {
        const errors: BuyerValidationErrors = {};

        if (!this.data.payment) {
            errors.payment = 'Не выбран вид оплаты';
        }
        if (!this.data.address.trim()) {
            errors.address = 'Укажите адрес';
        }
        if (!this.data.email.trim()) {
            errors.email = 'Укажите email';
        }
        if (!this.data.phone.trim()) {
            errors.phone = 'Укажите телефон';
        }

        return errors;
    }

    validateOrder(): BuyerValidationErrors {
        const errors: BuyerValidationErrors = {};
        if (!this.data.payment) errors.payment = 'Не выбран вид оплаты';
        if (!this.data.address.trim()) errors.address = 'Укажите адрес';
        return errors;
    }

    validateContacts(): BuyerValidationErrors {
        const errors: BuyerValidationErrors = {};
        if (!this.data.email.trim()) {
            errors.email = 'Укажите email';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.data.email)) {
            errors.email = 'Некорректный email';
        }
        if (!this.data.phone.trim()) {
            errors.phone = 'Укажите телефон';
        } else if (this.data.phone.replace(/\D/g, '').length < 10) {
            errors.phone = 'Некорректный телефон';
        }
        return errors;
    }
}
