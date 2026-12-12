import { BuyerValidationErrors, IBuyer, TPayment } from '../../types';

export class Buyer {
    protected data: IBuyer = {
        payment: null,
        email: '',
        phone: '',
        address: '',
    };

    protected setData(data: Partial<IBuyer>): void {
        this.data = { ...this.data, ...data };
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
    }

    setPayment(payment: TPayment): void {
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
