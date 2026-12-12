import { cloneTemplate } from '../../utils/utils';

export function createSuccess(total: number, onClose: () => void): HTMLElement {
    const container = cloneTemplate<HTMLElement>('#success');
    container.querySelector('.order-success__description')!.textContent = `Списано ${total} синапсов`;
    container.querySelector('.order-success__close')!.addEventListener('click', onClose);
    return container;
}
