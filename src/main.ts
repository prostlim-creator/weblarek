import './scss/styles.scss';
import { Api } from './components/base/Api';
import { AppEvents, EventEmitter } from './components/base/Events';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';
import { Catalog } from './components/Models/Catalog';
import { LarekApi } from './components/LarekApi';
import { BasketView } from './components/Views/Basket';
import { CatalogCard, createPreviewCard } from './components/Views/Card';
import { ContactsFormView, createContactsForm, createOrderForm, OrderFormView } from './components/Views/Forms';
import { Gallery } from './components/Views/Gallery';
import { Modal } from './components/Views/Modal';
import { Page } from './components/Views/Page';
import { createSuccess, Success } from './components/Views/Success';
import { BuyerValidationErrors, IBuyer, IProduct, IProductResponse } from './types';
import { API_URL } from './utils/constants';
import { cloneTemplate, ensureElement } from './utils/utils';

const events = new EventEmitter();
const catalog = new Catalog(events);
const basket = new Basket(events);
const buyer = new Buyer(events);
const larekApi = new LarekApi(new Api(API_URL));

const page = new Page(ensureElement('.header'), events);
const gallery = new Gallery(ensureElement('.gallery'));
const modal = new Modal(ensureElement('#modal-container'), events);
const basketView = new BasketView(cloneTemplate<HTMLElement>('#basket'), events);
const orderForm: OrderFormView = createOrderForm(events);
const contactsForm: ContactsFormView = createContactsForm(events);
const previewCard = createPreviewCard(events);
const success: Success = createSuccess(events);
const catalogCards = new Map<string, CatalogCard>();
let activeModal: 'basket' | 'preview' | 'order' | 'contacts' | 'success' | null = null;

function renderOrderForm(): void {
    orderForm.render({
        payment: buyer.getData().payment,
        address: buyer.getData().address,
        errors: buyer.validateOrder(),
    });
}

function renderContactsForm(errors: BuyerValidationErrors | string = buyer.validateContacts()): void {
    const data = buyer.getData();
    contactsForm.render({ email: data.email, phone: data.phone, errors });
}

function openBasket(): void {
    activeModal = 'basket';
    modal.open(basketView.render());
}

function openOrder(): void {
    if (basket.getCount() === 0) return;
    activeModal = 'order';
    modal.open(orderForm.render());
}

function openContacts(): void {
    activeModal = 'contacts';
    modal.open(contactsForm.render());
}

async function submitOrder(): Promise<void> {
    const buyerData = buyer.getData();

    try {
        if (!buyerData.payment) {
            throw new Error('Нельзя оформить заказ без способа оплаты');
        }
        const response = await larekApi.createOrder({
            ...buyerData,
            payment: buyerData.payment,
            total: basket.getTotal(),
            items: basket.getItems().map((item) => item.id),
        });
        basket.clear();
        buyer.clear();
        activeModal = 'success';
        modal.open(success.render({ total: response.total }));
    } catch (error) {
        console.error('Не удалось оформить заказ:', error);
        renderContactsForm('Не удалось оформить заказ');
    }
}

events.on<{ items: IProduct[] }>(AppEvents.catalogChanged, ({ items }) => {
    const ids = new Set(items.map(({ id }) => id));
    catalogCards.forEach((_, id) => {
        if (!ids.has(id)) catalogCards.delete(id);
    });
    const cards = items.map((item) => {
        let card = catalogCards.get(item.id);
        if (!card) {
            card = new CatalogCard(
                cloneTemplate<HTMLButtonElement>('#card-catalog'),
                events
            );
            catalogCards.set(item.id, card);
        }
        return card.render({ item });
    });
    gallery.render({ cards });
});

events.on<{ item: IProduct | null }>(AppEvents.catalogSelected, () => {
    const selected = catalog.getSelected();
    if (!selected) return;
    activeModal = 'preview';
    modal.open(previewCard.render({
        item: selected,
        inBasket: basket.contains(selected.id),
    }));
});

events.on<{ count: number; items: IProduct[]; total: number }>(
    AppEvents.basketChanged,
    ({ count, items, total }) => {
        page.render({ count });
        basketView.render({ items, total });
        if (activeModal === 'preview') {
            const selected = catalog.getSelected();
            if (selected) previewCard.render({ item: selected, inBasket: basket.contains(selected.id) });
        }
    }
);

events.on<Partial<IBuyer>>(AppEvents.buyerFieldChanged, (data) => {
    if ('payment' in data) buyer.setPayment(data.payment ?? null);
    if (data.address !== undefined) buyer.setAddress(data.address);
    if (data.email !== undefined) buyer.setEmail(data.email);
    if (data.phone !== undefined) buyer.setPhone(data.phone);
});

events.on<{ data: IBuyer; changed: (keyof IBuyer)[] }>(
    AppEvents.buyerChanged,
    ({ changed }) => {
        if (changed.some((key) => key === 'payment' || key === 'address')) renderOrderForm();
        if (changed.some((key) => key === 'email' || key === 'phone')) renderContactsForm();
    }
);

events.on<{ item: IProduct }>(AppEvents.previewProduct, ({ item }) => {
    catalog.setSelected(item);
});

events.on<{ item: IProduct }>(AppEvents.toggleBasketItem, ({ item }) => {
    if (basket.contains(item.id)) basket.removeItem(item);
    else if (item.price !== null) basket.addItem(item);
    modal.close();
    activeModal = null;
});

events.on<{ item: IProduct }>(AppEvents.removeBasketItem, ({ item }) => {
    basket.removeItem(item);
});

events.on<object>(AppEvents.openBasket, openBasket);
events.on<object>(AppEvents.openOrder, openOrder);
events.on<object>(AppEvents.openContacts, openContacts);
events.on<object>(AppEvents.submitOrder, () => {
    void submitOrder();
});
events.on<object>(AppEvents.closeModal, () => {
    modal.close();
    activeModal = null;
});

basket.clear();
buyer.clear();

larekApi.getProducts()
    .then((response: IProductResponse) => {
        catalog.setItems(response.items);
    })
    .catch((error: unknown) => {
        console.error('Не удалось загрузить каталог с сервера:', error);
    });
