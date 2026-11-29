import './scss/styles.scss';
import { Api } from './components/base/Api';
import { Basket } from './components/Models/Basket';
import { Buyer } from './components/Models/Buyer';
import { Catalog } from './components/Models/Catalog';
import { LarekApi } from './components/LarekApi';
import { API_URL } from './utils/constants';
import { apiProducts } from './utils/data';

const catalog = new Catalog();
const basket = new Basket();
const buyer = new Buyer();
const api = new Api(API_URL);
const larekApi = new LarekApi(api);

catalog.setItems(apiProducts.items);
console.log('Массив товаров из каталога:', catalog.getItems());

const firstProduct = catalog.getItems()[0];
if (firstProduct) { 
    catalog.setSelected(firstProduct);
    basket.addItem(firstProduct);
    basket.addItem(firstProduct);
}
console.log('Выбранный товар:', catalog.getSelected());
console.log('Товар из каталога по id:', catalog.getItem(apiProducts.items[0].id));
console.log('Товары в корзине:', basket.getItems());
console.log('Количество товаров в корзине:', basket.getCount());
console.log('Стоимость товаров в корзине:', basket.getTotal());
console.log('Товар есть в корзине:', basket.contains(apiProducts.items[0].id));

basket.removeItem(apiProducts.items[0]);
console.log('Корзина после удаления:', basket.getItems());
basket.addItem(apiProducts.items[0]);
basket.clear();
console.log('Корзина после очистки:', basket.getItems());

buyer.setAddress('Москва, Тестовая 1');
buyer.setPhone('+7 999 000-00-00');
buyer.setEmail('test@example.com');
buyer.setPayment('card');
console.log('Данные покупателя:', buyer.getData());
console.log('Ошибки валидации заполненных данных:', buyer.validate());
buyer.clear();
console.log('Ошибки после очистки данных:', buyer.validate());

larekApi.getProducts()
    .then((response) => {
        catalog.setItems(response.items);
        console.log('Каталог товаров, полученный с сервера:', catalog.getItems());
    })
    .catch((error) => {
        console.error('Не удалось получить каталог товаров:', error);
    });
