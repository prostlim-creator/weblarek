import { IEvents } from '../base/Events';
import { Component } from '../base/Component';
import { ensureElement } from '../../utils/utils';

type FormViewData = {
    errors: string;
    isValid: boolean;
};

export abstract class Form<T extends FormViewData> extends Component<T> {
    protected formElement: HTMLFormElement;
    protected submitButtonElement: HTMLButtonElement;
    protected errorContainerElement: HTMLElement;

    protected constructor(container: HTMLFormElement, events: IEvents, submitEvent: string) {
        super(container);
        this.formElement = container;
        this.submitButtonElement = ensureElement<HTMLButtonElement>('button[type="submit"]', container);
        this.errorContainerElement = ensureElement('.form__errors', container);
        this.formElement.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!this.submitButtonElement.disabled) events.emit(submitEvent, {});
        });
    }

    setErrors(errors: string): void {
        this.errorContainerElement.textContent = errors;
    }

    setValid(isValid: boolean): void {
        this.submitButtonElement.disabled = !isValid;
    }
}
