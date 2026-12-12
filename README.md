# Проектная работа "Веб-ларёк"

Веб-приложение интернет-магазина товаров для веб-разработчиков.
Пользователь просматривает каталог, открывает карточку товара, управляет корзиной
и оформляет заказ в двухэтапной форме.

## Стек

- HTML
- SCSS
- TypeScript
- Vite

## Запуск

Требуется Node.js и npm.

```bash
npm install
npm run dev
```

Сборка и проверка типов:

```bash
npm run build
```

Готовый сайт появляется в каталоге `dist/`. API и CDN задаются переменной
`VITE_API_ORIGIN` в файле `.env`.

```env
VITE_API_ORIGIN=https://larek.ffapi.ru
```

## Структура проекта

- `index.html` — разметка страницы, модального окна и шаблонов элементов.
- `src/main.ts` — точка входа; создаёт модели и представления и обрабатывает события.
- `src/types/index.ts` — общие интерфейсы и типы TypeScript проекта.
- `src/components/base/Component.ts` — базовый DOM-компонент.
- `src/components/base/Api.ts` — базовый HTTP-клиент.
- `src/components/base/Events.ts` — класс брокера событий.
- `src/components/LarekApi.ts` — работа с API каталога и заказов через `IApi`.
- `src/components/Models/` — модели данных: каталог, корзина и покупатель.
- `src/components/Views/` — классы представления карточек, корзины, форм и модального окна.
- `src/utils/constants.ts` — URL API/CDN и соответствия категорий.
- `src/utils/data.ts` — резервные данные каталога.
- `src/utils/utils.ts` — утилиты работы с DOM и шаблонами.
- `src/scss/` и `src/common.blocks/` — стили приложения.

## Архитектура MVP

В приложении использован паттерн MVP:

- **Model** хранит данные и выполняет операции над ними:
  `Catalog`, `Basket`, `Buyer`.
- **View** создаёт и обновляет элементы интерфейса:
  `Page`, `Gallery`, `CatalogCard`, `PreviewCard`, `BasketView`,
  `OrderFormView`, `ContactsFormView`, `Modal`, `Success`.
- **Presenter** находится в `src/main.ts`. Он связывает модели и представления,
  обрабатывает действия пользователя и запускает запросы через `LarekApi`.

Взаимодействие реализовано обратными вызовами и передачей экземпляров классов;
модели и представления не обращаются друг к другу напрямую.

## Типы данных

- `TPayment` — `'card' | 'cash'`.
- `IProduct` — товар: `id: string`, `description: string`, `image: string`,
  `title: string`, `category: string`, `price: number | null`.
- `IProductResponse` — ответ каталога: `total: number`, `items: IProduct[]`.
- `IBuyer` — данные покупателя: `payment: TPayment | null`, `email: string`,
  `phone: string`, `address: string`.
- `IOrder` — данные заказа: поля `IBuyer`, `total: number`, `items: string[]`.
- `IOrderResponse` — ответ сервера: `id: string`, `total: number`.
- `IApi` — интерфейс HTTP-клиента для типизированных методов `get` и `post`.
- `BuyerValidationErrors` — частичный словарь текстовых ошибок валидации.

## Модели

### Catalog

- Назначение: хранить каталог и выбранный товар.
- Конструктор: параметров не принимает.
- Поля: `items: IProduct[]`, `selected: IProduct | null`.
- `setItems(items: IProduct[]): void` — сохраняет товары.
- `getItems(): IProduct[]` — возвращает товары.
- `getItem(id: string): IProduct | undefined` — ищет товар по идентификатору.
- `setSelected(item: IProduct | null): void` — сохраняет выбранный товар.
- `getSelected(): IProduct | null` — возвращает выбранный товар.

### Basket

- Назначение: хранить товары корзины и вычислять итог.
- Конструктор: параметров не принимает.
- Поле: `items: IProduct[]`.
- `getItems(): IProduct[]` — возвращает товары.
- `addItem(item: IProduct): void` — добавляет товар без дубликатов.
- `removeItem(item: IProduct): void` — удаляет товар по идентификатору.
- `clear(): void` — очищает корзину.
- `getTotal(): number` — возвращает общую стоимость.
- `getCount(): number` — возвращает количество товаров.
- `contains(id: string): boolean` — проверяет наличие товара.

### Buyer

- Назначение: хранить поля оформления и валидировать покупателя.
- Конструктор: параметров не принимает.
- Поле: `data: IBuyer`.
- `getData(): IBuyer` — возвращает копию данных.
- `clear(): void` — сбрасывает данные.
- `setPayment(payment: TPayment): void` — сохраняет способ оплаты.
- `setAddress(address: string): void` — сохраняет адрес.
- `setPhone(phone: string): void` — сохраняет телефон.
- `setEmail(email: string): void` — сохраняет email.
- `validate(): BuyerValidationErrors` — проверяет все поля.
- `validateOrder(): BuyerValidationErrors` — проверяет оплату и адрес.
- `validateContacts(): BuyerValidationErrors` — проверяет email и телефон.

## Представления и базовые классы

### Component\<T>

- Назначение: базовый типизированный компонент для работы с корневым DOM-элементом.
- Конструктор: `constructor(container: HTMLElement)`.
- Поле: `protected readonly container: HTMLElement`.
- `render(data?: Partial<T>): HTMLElement` — записывает данные и возвращает корень.
- `protected setImage(element: HTMLImageElement, src: string, alt?: string): void`
  — устанавливает адрес и альтернативный текст изображения.

### Modal

- Назначение: открывать, закрывать и очищать модальное окно.
- Конструктор: `constructor(container: HTMLElement)`.
- Поля: `closeButton: HTMLButtonElement`, `contentContainer: HTMLElement`.
- `open(content: HTMLElement): void` — помещает контент и показывает окно.
- `close(): void` — скрывает окно и очищает контент.
- Закрытие выполняется кнопкой и щелчком по фоновой области.

### CatalogCard и PreviewCard

- Назначение: карточка каталога и подробное представление товара.
- Конструкторы принимают корневой `HTMLElement` и callback действия.
- Кэшируют заголовок, категорию, изображение, цену и управляющую кнопку.
- `setData(item: IProduct, ...): void` — обновляет представление.
- Карточка с `price === null` блокируется и показывает «Недоступно».

### Page и Gallery

- `Page` хранит кнопку корзины и счётчик, метод `setCounter(count: number): void`
  обновляет количество товаров.
- `Gallery` хранит корневой контейнер каталога и метод
  `setItems(cards: HTMLElement[]): void` заменяет карточки.

### BasketView

- Назначение: отображать список корзины и итоговую стоимость.
- Конструктор принимает контейнер, callback удаления товара и callback оформления.
- `setData(items: IProduct[], total: number): void` обновляет список, итог,
  состояние кнопки оформления и пустое состояние корзины.

### OrderFormView и ContactsFormView

- Назначение: двухэтапное оформление заказа.
- Конструкторы принимают форму и callbacks изменения полей и отправки.
- DOM-поля и кнопки кэшируются при создании.
- Методы `setData(...): void` обновляют значения, ошибки и доступность кнопки.
- Первая форма валидирует способ оплаты и адрес, вторая — email и телефон.

### Success

- Назначение: показать успешное завершение оплаты.
- Функция `createSuccess(total: number, onClose: () => void): HTMLElement`
  создаёт представление результата и callback закрытия.

## API

### Api

- Назначение: выполнять HTTP-запросы к серверу.
- Конструктор: `constructor(baseUrl: string, options: RequestInit = {})`.
- Поля: `baseUrl: string`, `protected options: RequestInit`.
- `get<T extends object>(uri: string): Promise<T>` — GET-запрос.
- `post<T extends object>(uri: string, data: object, method?: ApiPostMethods): Promise<T>`
  — POST-запрос или указанный HTTP-метод.
- `protected handleResponse<T>(response: Response): Promise<T>` — проверяет ответ.

### LarekApi

- Назначение: составлять типизированные запросы товара и заказа.
- Конструктор: `constructor(api: IApi)`.
- Поле: `protected api: IApi`.
- `getProducts(): Promise<IProductResponse>` — GET `/product/`.
- `createOrder(order: IOrder): Promise<IOrderResponse>` — POST `/order/`.

## EventEmitter

Класс реализует подписки и публикацию событий через паттерн «Наблюдатель».
Конструктор параметров не принимает. Поле `_events` хранит подписчиков.
Методы:

- `on<T extends object>(event: EventName, callback: (data: T) => void): void`.
- `off(event: EventName, callback: Subscriber): void`.
- `emit<T extends object>(event: string, data?: T): void`.
- `trigger<T extends object>(event: string, context?: Partial<T>): (data: T) => void`.
- `onAll(callback: (event: EmitterEvent) => void): void`.
- `offAll(): void`.
