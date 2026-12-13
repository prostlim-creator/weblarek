import './scss/styles.scss';
import { Api } from './components/base/Api';
import { EventEmitter } from './components/base/Events';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';
import { Catalog } from './components/Models/Catalog';
import { LarekApi } from './components/LarekApi';
import { BasketCard } from './components/Views/BasketCard';
import { BasketView } from './components/Views/BasketView';
import { CatalogCard } from './components/Views/CatalogCard';
import { createPreviewCard } from './components/Views/PreviewCard';
import { ContactsFormView, createContactsForm } from './components/Views/ContactsFormView';
import { createOrderForm, OrderFormView } from './components/Views/OrderFormView';
import { Gallery } from './components/Views/Gallery';
import { Modal } from './components/Views/Modal';
import { Page } from './components/Views/Page';
import { createSuccess } from './components/Views/Success';
import { BuyerValidationErrors, IBuyer, IProduct, IProductResponse } from './types';
import { API_URL, AppEvents, categoryMap, CDN_URL } from './utils/constants';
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
const success = createSuccess(events);

function getPriceText(price: number | null): string {
    return price === null ? 'Недоступно' : `${price} синапсов`;
}

function setProductCardData(
    card: CatalogCard | ReturnType<typeof createPreviewCard>,
    item: IProduct
): void {
    card.setTitle(item.title);
    card.setPrice(getPriceText(item.price));
    card.setCategory(
        item.category,
        categoryMap[item.category as keyof typeof categoryMap] ?? 'card__category_other'
    );
    card.setImageSource(`${CDN_URL}${item.image}`, item.title);
}

function selectValidationErrors(
    errors: BuyerValidationErrors,
    fields: (keyof IBuyer)[]
): BuyerValidationErrors {
    const selected: BuyerValidationErrors = {};
    fields.forEach((field) => {
        const message = errors[field];
        if (message) selected[field] = message;
    });
    return selected;
}

function renderOrderForm(errors: BuyerValidationErrors): void {
    const data = buyer.getData();
    const formErrors = selectValidationErrors(errors, ['payment', 'address']);
    orderForm.setAddress(data.address);
    orderForm.setPayment(data.payment);
    orderForm.setErrors(Object.values(formErrors).join('; '));
    orderForm.setValid(Object.keys(formErrors).length === 0);
}

function renderContactsForm(errors: BuyerValidationErrors, requestError?: string): void {
    const data = buyer.getData();
    const formErrors = selectValidationErrors(errors, ['email', 'phone']);
    contactsForm.setEmail(data.email);
    contactsForm.setPhone(data.phone);
    contactsForm.setErrors(
        [requestError, Object.values(formErrors).join('; ')].filter(Boolean).join('; ')
    );
    contactsForm.setValid(Object.keys(formErrors).length === 0);
}

function openBasket(): void {
    modal.open(basketView.render());
}

function openOrder(): void {
    if (basket.getCount() === 0) return;
    modal.open(orderForm.render());
}

function openContacts(): void {
    modal.open(contactsForm.render());
}

async function submitOrder(): Promise<void> {
    const buyerData = buyer.getData();

    try {
        const response = await larekApi.createOrder({
            ...buyerData,
            total: basket.getTotal(),
            items: basket.getItems().map((item) => item.id),
        });
        basket.clear();
        buyer.clear();
        success.setTotal(response.total);
        modal.open(success.render());
    } catch (error) {
        console.error('Не удалось оформить заказ:', error);
        renderContactsForm(buyer.validate(), 'Не удалось оформить заказ');
    }
}

events.on<object>(AppEvents.catalogChanged, () => {
    const items = catalog.getItems();
    const cards = items.map((item) => {
        const card = new CatalogCard(
            cloneTemplate<HTMLButtonElement>('#card-catalog'),
            () => events.emit(AppEvents.previewProduct, { item })
        );
        setProductCardData(card, item);
        return card.render();
    });
    gallery.setCards(cards);
});

events.on<object>(AppEvents.catalogSelected, () => {
    const selected = catalog.getSelected();
    if (!selected) return;
    setProductCardData(previewCard, selected);
    previewCard.setDescription(selected.description);
    previewCard.setActionButtonText(
        selected.price === null
            ? 'Недоступно'
            : basket.contains(selected.id) ? 'Удалить из корзины' : 'В корзину'
    );
    previewCard.setActionButtonDisabled(selected.price === null);
    modal.open(previewCard.render());
});

events.on<object>(AppEvents.basketChanged, () => {
    const items = basket.getItems();
    const count = basket.getCount();
    const rows = items.map((item, index) => {
        const card = new BasketCard(
            cloneTemplate<HTMLLIElement>('#card-basket'),
            () => events.emit(AppEvents.removeBasketItem, { item })
        );
        card.setTitle(item.title);
        card.setPrice(getPriceText(item.price));
        card.setIndex(index);
        return card.render();
    });

    page.setCount(count);
    basketView.setItems(rows);
    basketView.setTotal(basket.getTotal());
    basketView.setOrderButtonDisabled(count === 0);
});

events.on<Partial<IBuyer>>(AppEvents.buyerFieldChanged, (data) => {
    if ('payment' in data) buyer.setPayment(data.payment ?? null);
    if (data.address !== undefined) buyer.setAddress(data.address);
    if (data.email !== undefined) buyer.setEmail(data.email);
    if (data.phone !== undefined) buyer.setPhone(data.phone);
});

events.on<object>(AppEvents.buyerChanged, () => {
    const errors = buyer.validate();
    renderOrderForm(errors);
    renderContactsForm(errors);
});

events.on<{ item: IProduct }>(AppEvents.previewProduct, ({ item }) => {
    catalog.setSelected(item);
});

events.on<object>(AppEvents.toggleBasketItem, () => {
    const item = catalog.getSelected();
    if (!item || item.price === null) return;
    if (basket.contains(item.id)) basket.removeItem(item);
    else basket.addItem(item);
    modal.close();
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
