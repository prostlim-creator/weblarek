import './scss/styles.scss';
import { Api } from './components/base/Api';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';
import { Catalog } from './components/Models/Catalog';
import { LarekApi } from './components/LarekApi';
import { BasketView } from './components/Views/Basket';
import { createCatalogCard, createPreviewCard } from './components/Views/Card';
import { ContactsFormView, createContactsForm, createOrderForm } from './components/Views/Forms';
import { Gallery } from './components/Views/Gallery';
import { Modal } from './components/Views/Modal';
import { Page } from './components/Views/Page';
import { createSuccess } from './components/Views/Success';
import { IProduct } from './types';
import { API_URL } from './utils/constants';
import { apiProducts } from './utils/data';
import { cloneTemplate, ensureElement } from './utils/utils';

const catalog = new Catalog();
const basket = new Basket();
const buyer = new Buyer();
const larekApi = new LarekApi(new Api(API_URL));

let activeContactsView: ContactsFormView | null = null;

const page = new Page(document.body, openBasket);
const gallery = new Gallery(ensureElement('.gallery'));
const modal = new Modal(ensureElement('#modal-container'));

function refreshGallery(): void {
    const cards = catalog.getItems().map((item) =>
        createCatalogCard(item, openPreview)
    );
    gallery.setItems(cards);
}

function refreshBasketCounter(): void {
    page.setCounter(basket.getCount());
}

function openPreview(item: IProduct): void {
    catalog.setSelected(item);
    modal.open(createPreviewCard(item, basket.contains(item.id), (selectedItem) => {
        if (basket.contains(selectedItem.id)) {
            basket.removeItem(selectedItem);
        } else if (selectedItem.price !== null) {
            basket.addItem(selectedItem);
        }
        refreshBasketCounter();
        modal.close();
    }));
}

function openBasket(): void {
    const basketContainer = cloneTemplate<HTMLElement>('#basket');
    const basketView = new BasketView(
        basketContainer,
        (item) => {
            basket.removeItem(item);
            refreshBasketCounter();
            openBasket();
        },
        openOrder
    );
    basketView.setData(basket.getItems(), basket.getTotal());
    modal.open(basketContainer);
}

function openOrder(): void {
    if (basket.getCount() === 0) return;

    const orderForm = createOrderForm(
        (data) => {
            if (data.payment) buyer.setPayment(data.payment);
            if (data.address !== undefined) buyer.setAddress(data.address);
            const buyerData = buyer.getData();
            orderForm.view.setData(
                buyerData.payment,
                buyerData.address,
                buyer.validateOrder()
            );
        },
        openContacts
    );
    const buyerData = buyer.getData();
    orderForm.view.setData(buyerData.payment, buyerData.address, buyer.validateOrder());
    modal.open(orderForm.container);
}

function openContacts(): void {
    const contactsForm = createContactsForm(
        (data) => {
            if (data.email !== undefined) buyer.setEmail(data.email);
            if (data.phone !== undefined) buyer.setPhone(data.phone);
            const buyerData = buyer.getData();
            contactsForm.view.setData(
                buyerData.email,
                buyerData.phone,
                buyer.validateContacts()
            );
        },
        submitOrder
    );
    activeContactsView = contactsForm.view;
    const buyerData = buyer.getData();
    contactsForm.view.setData(buyerData.email, buyerData.phone, buyer.validateContacts());
    modal.open(contactsForm.container);
}

async function submitOrder(): Promise<void> {
    const orderErrors = buyer.validateOrder();
    const contactErrors = buyer.validateContacts();
    if (Object.keys(orderErrors).length > 0 || Object.keys(contactErrors).length > 0) {
        activeContactsView?.setServerError(
            Object.values({ ...orderErrors, ...contactErrors }).join('; ')
        );
        return;
    }
    const total = basket.getTotal();
    const buyerData = buyer.getData();
    if (!buyerData.payment) return;

    try {
        await larekApi.createOrder({
            ...buyerData,
            payment: buyerData.payment,
            total,
            items: basket.getItems().map((item) => item.id),
        });
        basket.clear();
        buyer.clear();
        refreshBasketCounter();
        modal.open(createSuccess(total, () => modal.close()));
    } catch (error) {
        console.error('Не удалось оформить заказ:', error);
        activeContactsView?.setServerError('Не удалось оформить заказ');
    }
}

larekApi.getProducts()
    .then((response) => {
        catalog.setItems(response.items);
        refreshGallery();
    })
    .catch((error) => {
        console.warn('Не удалось получить каталог с сервера, используются данные заглушки:', error);
        catalog.setItems(apiProducts.items);
        refreshGallery();
    });

refreshBasketCounter();
